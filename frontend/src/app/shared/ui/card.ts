import { Directive } from '@angular/core';

/** Moldura da marca. A cor de fundo e a sombra são escolhidas em quem usa. */
@Directive({
  selector: '[appCard]',
  host: { class: 'rounded-marca border-2 border-preto' },
})
export class Card {}
