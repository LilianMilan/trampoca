import { Component } from '@angular/core';

/** Selo com cadeado para funções que ainda vão chegar. O texto vem de quem usa. */
@Component({
  selector: 'app-em-breve',
  template: `
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
      class="shrink-0"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
    <span>Em breve: <ng-content /></span>
  `,
  host: {
    class:
      'flex items-center gap-2 rounded-marca border-2 border-dashed border-preto/45 px-3 py-2.5 ' +
      'text-sm font-semibold text-suave',
  },
})
export class EmBreve {}
