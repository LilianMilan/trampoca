import { Component, computed, inject } from '@angular/core';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { Router } from '@angular/router';
import { Auth } from '../auth/auth';

/** Bolinha com a inicial do nome. Abre um menu com "Sair". */
@Component({
  selector: 'app-menu-conta',
  imports: [CdkMenu, CdkMenuItem, CdkMenuTrigger],
  template: `
    <button
      type="button"
      class="flex size-11 items-center justify-center rounded-full border-2 border-preto bg-amarelo font-bold"
      [attr.aria-label]="'Conta de ' + nome()"
      [cdkMenuTriggerFor]="menu"
    >
      {{ inicial() }}
    </button>

    <ng-template #menu>
      <div
        cdkMenu
        class="mt-2 flex min-w-48 flex-col rounded-marca border-2 border-preto bg-white p-1.5 shadow-dura"
      >
        <p class="truncate px-3 py-2 text-sm text-suave">{{ email() }}</p>
        <button
          cdkMenuItem
          type="button"
          class="min-h-11 rounded-campo px-3 text-left font-semibold hover:bg-creme focus:bg-amarelo focus:outline-none"
          (cdkMenuItemTriggered)="sair()"
        >
          Sair
        </button>
      </div>
    </ng-template>
  `,
})
export class MenuConta {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected readonly nome = computed(() => this.auth.usuario()?.nome ?? '');
  protected readonly email = computed(() => this.auth.usuario()?.email ?? '');
  protected readonly inicial = computed(() => this.nome().charAt(0).toUpperCase());

  protected sair(): void {
    this.auth.sair();
    this.router.navigateByUrl('/entrar');
  }
}
