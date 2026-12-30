import { Component } from '@angular/core';

/** O tamanho vem de fora, por classe: <app-logo class="text-[56px]" /> */
@Component({
  selector: 'app-logo',
  template: `Trampo<span class="text-rosa">ca</span>`,
  styles: `
    :host {
      display: inline-block;
      line-height: 1;
      /* Contorno grosso gruda as letras no tamanho pequeno: abre um pouco o espaço. */
      letter-spacing: calc(2px - 0.035em);
    }
  `,
  host: { class: 'titulo contorno' },
})
export class Logo {}
