import { Component } from '@angular/core';

/** O tamanho vem de fora, por classe: <app-logo class="text-[56px]" /> */
@Component({
  selector: 'app-logo',
  template: `Trampo<span class="text-rosa">ca</span>`,
  styles: `
    :host {
      --c: max(1.5px, 0.042em);
      --b: max(2.5px, 0.065em);
      display: inline-block;
      line-height: 1;
      /* Contorno grosso gruda as letras no tamanho pequeno: abre um pouco o espaço. */
      letter-spacing: calc(1.5px - 0.03em);
      text-shadow:
        calc(-1 * var(--c)) calc(-1 * var(--c)) 0 #171717,
        var(--c) calc(-1 * var(--c)) 0 #171717,
        calc(-1 * var(--c)) var(--c) 0 #171717,
        var(--c) var(--c) 0 #171717,
        0 var(--b) 0 #171717,
        var(--c) var(--b) 0 #171717;
    }
  `,
  host: { class: 'titulo text-white' },
})
export class Logo {}
