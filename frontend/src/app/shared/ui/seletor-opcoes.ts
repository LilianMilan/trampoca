import { Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface OpcaoSeletor {
  valor: unknown;
  texto: string;
}

/**
 * Botões que ligam e desligam, ligados a um form control.
 * Uma escolha (valor) ou várias (lista de valores), conforme `multiplo`.
 */
@Component({
  selector: 'app-seletor-opcoes',
  template: `
    @for (opcao of opcoes(); track opcao.texto) {
      <button
        type="button"
        class="min-h-11 rounded-campo border-2 border-preto bg-white px-3.5 text-sm aria-pressed:bg-amarelo aria-pressed:font-bold disabled:opacity-60"
        [class.flex-1]="esticar()"
        [attr.aria-pressed]="marcado(opcao.valor)"
        [disabled]="desabilitado()"
        (click)="alternar(opcao.valor)"
        (blur)="aoTocar()"
      >
        {{ opcao.texto }}
      </button>
    }
  `,
  host: { role: 'group', class: 'flex flex-wrap gap-2' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SeletorOpcoes), multi: true },
  ],
})
export class SeletorOpcoes implements ControlValueAccessor {
  readonly opcoes = input.required<OpcaoSeletor[]>();
  readonly multiplo = input(false);
  /** Botões dividem a largura igualmente (ex.: dias de 1 a 5). */
  readonly esticar = input(false);

  protected readonly valor = signal<unknown>(null);
  protected readonly desabilitado = signal(false);

  private aoMudar: (valor: unknown) => void = () => {};
  protected aoTocar: () => void = () => {};

  protected marcado(valor: unknown): boolean {
    const atual = this.valor();
    return this.multiplo() ? ((atual as unknown[] | null) ?? []).includes(valor) : atual === valor;
  }

  protected alternar(valor: unknown): void {
    let novo: unknown;
    if (this.multiplo()) {
      const lista = (this.valor() as unknown[] | null) ?? [];
      novo = lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
    } else {
      novo = this.valor() === valor ? null : valor;
    }
    this.valor.set(novo);
    this.aoMudar(novo);
    this.aoTocar();
  }

  writeValue(valor: unknown): void {
    this.valor.set(valor);
  }
  registerOnChange(fn: (valor: unknown) => void): void {
    this.aoMudar = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.aoTocar = fn;
  }
  setDisabledState(desabilitado: boolean): void {
    this.desabilitado.set(desabilitado);
  }
}
