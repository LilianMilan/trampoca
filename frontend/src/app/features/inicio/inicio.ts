import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../core/auth/auth';
import { Botao } from '../../shared/ui/botao';
import { Logo } from '../../shared/ui/logo';

/** Provisória: só existe para o login ter aonde chegar. A tela real vem em outra etapa. */
@Component({
  selector: 'app-inicio',
  imports: [Botao, Logo],
  template: `
    <main class="mx-auto flex max-w-xl flex-col items-start gap-5 px-6 py-16">
      <app-logo class="text-[28px]" />
      <h1 class="titulo text-[32px] lg:text-[44px]">Oi, {{ auth.usuario()?.nome }}</h1>
      <p class="text-suave">O início ainda está em construção.</p>
      <button appBotao type="button" (click)="sair()">Sair</button>
    </main>
  `,
})
export class Inicio {
  protected readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected sair(): void {
    this.auth.sair();
    this.router.navigateByUrl('/entrar');
  }
}
