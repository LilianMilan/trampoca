import { Component, input } from '@angular/core';

/**
 * Rótulo + controle + mensagem de erro. O controle é projetado por quem usa.
 * Com `grupo`, o rótulo vira um texto com id, para um grupo de botões usar em aria-labelledby.
 */
@Component({
  selector: 'app-campo',
  template: `
    @if (grupo()) {
      <span class="mb-1.5 block text-[13px] font-bold" [id]="para() + '-rotulo'">{{
        rotulo()
      }}</span>
    } @else {
      <label class="mb-1.5 block text-[13px] font-bold" [attr.for]="para()">{{ rotulo() }}</label>
    }
    <ng-content />
    @if (erro(); as mensagem) {
      <p class="mt-1.5 text-[13px] font-semibold" [id]="para() + '-erro'">
        <span aria-hidden="true">✕</span> {{ mensagem }}
      </p>
    }
  `,
  host: { class: 'block', '[attr.data-erro]': 'erro() ? "" : null' },
})
export class Campo {
  readonly rotulo = input.required<string>();
  /** id do controle projetado (ou base dos ids, quando é grupo). */
  readonly para = input.required<string>();
  readonly erro = input<string | null>(null);
  readonly grupo = input(false);
}
