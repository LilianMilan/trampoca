import { Directive } from '@angular/core';

/** Botão rosa de ação. Funciona em <button appBotao> e <a appBotao>. */
@Directive({
  selector: 'button[appBotao], a[appBotao]',
  host: {
    class:
      'flex min-h-12 items-center justify-center gap-2 rounded-marca border-2 border-preto ' +
      'bg-rosa px-[18px] font-bold text-preto shadow-dura ' +
      'active:translate-[3px] active:shadow-none disabled:opacity-60',
  },
})
export class Botao {}
