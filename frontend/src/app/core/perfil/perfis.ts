import { computed, inject, Injectable, linkedSignal } from '@angular/core';
import { delay, Observable, of, tap } from 'rxjs';
import { Auth } from '../auth/auth';
import { AGORA } from '../tempo/agora';
import { CORTE_PADRAO } from '../vagas/vaga';
import { Curriculo, DadosProfissionais, PerfilUsuario } from './perfil';
import { dadosDeExemplo, perfilDeExemplo } from './perfil-exemplo';

export interface LeituraCurriculo {
  curriculo: Curriculo;
  dados: DadosProfissionais;
}

/**
 * Perfil de quem está logado. SIMULADO: conta nova começa sem perfil (onboarding);
 * quem entra pela aba "Entrar" recebe o perfil de exemplo.
 */
@Injectable({ providedIn: 'root' })
export class Perfis {
  private readonly auth = inject(Auth);
  private readonly agora = inject(AGORA);

  // linkedSignal: recalcula sozinho quando muda quem está logado, e também aceita set().
  private readonly _atual = linkedSignal<PerfilUsuario | null>(() => {
    const usuario = this.auth.usuario();
    if (!usuario || usuario.contaNova) return null;
    return perfilDeExemplo(this.agora());
  });

  readonly atual = this._atual.asReadonly();
  readonly completo = computed(() => this._atual() !== null);
  readonly corte = computed(() => this._atual()?.preferencias.corte ?? CORTE_PADRAO);

  salvar(perfil: PerfilUsuario): Observable<PerfilUsuario> {
    return of(perfil).pipe(
      delay(400),
      tap((p) => this._atual.set(p)),
    );
  }

  /** Vai virar o envio do PDF para a API, que chama a IA. */
  lerCurriculo(arquivo: File): Observable<LeituraCurriculo> {
    const leitura = {
      curriculo: { nomeArquivo: arquivo.name, lidoEm: this.agora() },
      dados: dadosDeExemplo(),
    };
    return of(leitura).pipe(delay(1500));
  }
}
