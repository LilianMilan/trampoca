import { inject, Injectable } from '@angular/core';
import { defer, delay, Observable, of, throwError } from 'rxjs';
import { Perfis } from '../perfil/perfis';
import { Analise } from './analise';
import { analisarVaga } from './analisar-vaga';

export class VagaSemTecnologias extends Error {}

/** Hoje analisa no navegador, por regras. Depois vai chamar a API, que usa IA. */
@Injectable({ providedIn: 'root' })
export class Analises {
  private readonly perfis = inject(Perfis);

  analisar(texto: string): Observable<Analise> {
    return defer(() => {
      const perfil = this.perfis.atual();
      const analise = perfil ? analisarVaga(texto, perfil) : null;
      return analise ? of(analise) : throwError(() => new VagaSemTecnologias());
    }).pipe(delay(1200));
  }
}
