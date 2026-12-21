import { Component, input } from '@angular/core';

/** Rótulo + entrada + mensagem de erro. O <input> é projetado por quem usa. */
@Component({
  selector: 'app-campo',
  template: `
    <label class="mb-1.5 block text-[13px] font-bold" [attr.for]="para()">{{ rotulo() }}</label>
    <ng-content />
    @if (erro(); as mensagem) {
      <p class="mt-1.5 text-[13px] font-semibold" [id]="para() + '-erro'">
        <span aria-hidden="true">✕</span> {{ mensagem }}
      </p>
    }
  `,
  host: { class: 'block' },
})
export class Campo {
  readonly rotulo = input.required<string>();
  /** id do <input> projetado. */
  readonly para = input.required<string>();
  readonly erro = input<string | null>(null);
}
