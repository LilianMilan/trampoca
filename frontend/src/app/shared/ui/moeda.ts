import { Directive, ElementRef, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const MAXIMO_DIGITOS = 9;

/** 1500 → "1.500,00" */
export function formatarReais(valor: number): string {
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Limpa e formata o que a pessoa digitou, sem completar os centavos:
 * "1500" → "1.500", "8500,5" → "8.500,5", "abc12" → "12".
 */
export function formatarDigitando(texto: string): { exibido: string; valor: number | null } {
  const limpo = texto.replace(/[^\d,]/g, '');
  const virgula = limpo.indexOf(',');
  const inteiro = (virgula === -1 ? limpo : limpo.slice(0, virgula))
    .replace(/^0+(?=\d)/, '')
    .slice(0, MAXIMO_DIGITOS);
  const centavos =
    virgula === -1
      ? null
      : limpo
          .slice(virgula + 1)
          .replace(/,/g, '')
          .slice(0, 2);

  if (!inteiro && centavos === null) return { exibido: '', valor: null };

  const parteInteira = Number(inteiro || '0').toLocaleString('pt-BR');
  const exibido = centavos === null ? parteInteira : `${parteInteira},${centavos}`;
  const valor = Number(`${inteiro || '0'}.${centavos || '0'}`);
  return { exibido, valor };
}

/**
 * Campo de dinheiro em reais: <input appMoeda formControlName="...">.
 * Mostra "1.500,00", mas o formulário guarda o número 1500.
 */
@Directive({
  selector: 'input[appMoeda]',
  host: {
    type: 'text',
    inputmode: 'decimal',
    autocomplete: 'off',
    '(input)': 'aoDigitar()',
    '(blur)': 'aoSair()',
  },
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Moeda), multi: true }],
})
export class Moeda implements ControlValueAccessor {
  private readonly campo = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private valor: number | null = null;
  private aoMudar: (valor: number | null) => void = () => {};
  private aoTocar: () => void = () => {};

  protected aoDigitar(): void {
    const { value, selectionStart } = this.campo;
    // Quantos dígitos/vírgula havia antes do cursor, para devolver o cursor ao mesmo lugar.
    const antesDoCursor = value
      .slice(0, selectionStart ?? value.length)
      .replace(/[^\d,]/g, '').length;

    const { exibido, valor } = formatarDigitando(value);
    this.campo.value = exibido;
    this.posicionarCursor(exibido, antesDoCursor);

    if (valor !== this.valor) {
      this.valor = valor;
      this.aoMudar(valor);
    }
  }

  protected aoSair(): void {
    if (this.valor !== null) this.campo.value = formatarReais(this.valor);
    this.aoTocar();
  }

  private posicionarCursor(exibido: string, caracteres: number): void {
    let posicao = 0;
    for (let contados = 0; posicao < exibido.length && contados < caracteres; posicao++) {
      if (/[\d,]/.test(exibido[posicao])) contados++;
    }
    this.campo.setSelectionRange(posicao, posicao);
  }

  writeValue(valor: number | null): void {
    this.valor = valor ?? null;
    this.campo.value = this.valor === null ? '' : formatarReais(this.valor);
  }
  registerOnChange(fn: (valor: number | null) => void): void {
    this.aoMudar = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.aoTocar = fn;
  }
  setDisabledState(desabilitado: boolean): void {
    this.campo.disabled = desabilitado;
  }
}
