import { computed, Injectable, signal } from '@angular/core';
import { delay, Observable, of, tap } from 'rxjs';

export interface Usuario {
  nome: string;
  email: string;
}

export interface Credenciais {
  email: string;
  senha: string;
}

export interface NovaConta extends Credenciais {
  nome: string;
}

/**
 * Login SIMULADO: aceita qualquer e-mail e senha, e a sessão some ao recarregar a página.
 * Quando a API existir, só os métodos `entrar` e `criarConta` mudam (HttpClient + JWT).
 */
@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly _usuario = signal<Usuario | null>(null);

  readonly usuario = this._usuario.asReadonly();
  readonly autenticado = computed(() => this._usuario() !== null);

  entrar({ email }: Credenciais): Observable<Usuario> {
    return this.simularResposta({ nome: email.split('@')[0], email });
  }

  criarConta({ nome, email }: NovaConta): Observable<Usuario> {
    return this.simularResposta({ nome: nome.trim(), email });
  }

  sair(): void {
    this._usuario.set(null);
  }

  private simularResposta(usuario: Usuario): Observable<Usuario> {
    return of(usuario).pipe(
      delay(500),
      tap((u) => this._usuario.set(u)),
    );
  }
}
