import { Component, input, output } from '@angular/core';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { RouterLink } from '@angular/router';
import { ETAPAS, Etapa } from '../../core/vagas/vaga';

export interface CartaoInfo {
  id: number;
  empresa: string;
  cargo: string;
  etapa: Etapa;
  encaixe: number;
  vale: boolean;
  rodape: string;
  urgente: boolean;
}

/** Cartão do quadro. O "Mover para..." faz o mesmo que arrastar, e funciona no teclado e no celular. */
@Component({
  selector: 'app-cartao-vaga',
  imports: [RouterLink, CdkMenu, CdkMenuItem, CdkMenuTrigger],
  template: `
    <article
      class="flex flex-col gap-1.5 rounded-campo border-2 border-preto bg-white p-2.5 shadow-dura"
      [class.border-l-8]="cartao().urgente"
      [class.border-l-rosa!]="cartao().urgente"
    >
      <div class="flex items-start justify-between gap-1.5">
        <a [routerLink]="['/vagas', cartao().id]" class="min-w-0 after:absolute after:inset-0">
          <span class="block text-sm font-bold">{{ cartao().empresa }}</span>
          <span class="block text-[13px] text-suave">{{ cartao().cargo }}</span>
        </a>
        <span
          class="shrink-0 rounded-full border-2 border-preto bg-white px-1.5 py-0.5 text-xs font-semibold"
          [class.bg-amarelo!]="cartao().vale"
          >{{ cartao().encaixe }}%<span class="sr-only"> de encaixe</span></span
        >
      </div>
      <div
        class="flex items-center justify-between gap-2 border-t-2 border-dashed border-preto/25 pt-1.5"
      >
        <span class="text-xs font-semibold">{{ cartao().rodape }}</span>
        <button
          type="button"
          class="relative z-10 flex shrink-0 items-center justify-center rounded-campo border-2 border-preto bg-white text-xs font-semibold hover:bg-creme"
          [class]="compacto() ? 'size-9' : 'min-h-9 px-2.5'"
          [attr.aria-label]="'Mover ' + cartao().empresa + ' para outra etapa'"
          [cdkMenuTriggerFor]="etapas"
        >
          @if (compacto()) {
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M7 4 3 8l4 4" />
              <path d="M3 8h13" />
              <path d="m17 20 4-4-4-4" />
              <path d="M21 16H8" />
            </svg>
          } @else {
            Mover para...
          }
        </button>
      </div>
    </article>

    <ng-template #etapas>
      <div
        cdkMenu
        class="mt-1 flex min-w-44 flex-col rounded-marca border-2 border-preto bg-white p-1.5 shadow-dura"
      >
        @for (etapa of outrasEtapas(); track etapa.id) {
          <button
            cdkMenuItem
            type="button"
            class="min-h-11 rounded-campo px-3 text-left text-sm font-semibold hover:bg-creme focus:bg-amarelo focus:outline-none"
            (cdkMenuItemTriggered)="mover.emit(etapa.id)"
          >
            {{ etapa.nome }}
          </button>
        }
      </div>
    </ng-template>
  `,
  host: { class: 'relative block' },
})
export class CartaoVaga {
  readonly cartao = input.required<CartaoInfo>();
  /** No desktop o botão vira só um ícone, para sobrar espaço no cartão estreito. */
  readonly compacto = input(false);
  readonly mover = output<Etapa>();

  protected outrasEtapas() {
    return ETAPAS.filter((e) => e.id !== this.cartao().etapa);
  }
}
