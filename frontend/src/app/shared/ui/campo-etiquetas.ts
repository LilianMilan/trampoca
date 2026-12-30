import { Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const TAMANHO_MAXIMO = 40;

/** Lista de etiquetas editável (skills, cidades), ligada a um form control de string[]. */
@Component({
  selector: 'app-campo-etiquetas',
  template: `
    <div
      class="flex flex-wrap items-center gap-2 rounded-campo border-2 border-preto bg-white p-2 focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-preto"
      [class.bg-rosa-claro!]="invalido()"
    >
      @for (item of itens(); track item) {
        <span
          class="inline-flex items-center gap-1 rounded-full border-2 border-preto bg-white py-1 pr-1 pl-2.5 text-[13px] font-semibold"
        >
          {{ item }}
          <button
            type="button"
            class="flex size-7 items-center justify-center rounded-full text-base font-bold hover:bg-creme"
            [attr.aria-label]="'Remover ' + item"
            [disabled]="desabilitado()"
            (click)="remover(item)"
          >
            ×
          </button>
        </span>
      }
      <input
        class="min-h-9 min-w-28 flex-1 bg-transparent px-1 text-[15px] outline-none placeholder:text-suave"
        [id]="idEntrada()"
        [placeholder]="placeholder()"
        [attr.maxlength]="tamanhoMaximo"
        [attr.aria-invalid]="invalido()"
        [attr.aria-describedby]="descricao()"
        [disabled]="desabilitado()"
        [value]="rascunho()"
        (input)="rascunho.set($any($event.target).value)"
        (keydown.enter)="$event.preventDefault(); adicionar()"
        (keydown.,)="$event.preventDefault(); adicionar()"
        (keydown.backspace)="removerUltimoSeVazio()"
        (blur)="adicionar(); aoTocar()"
      />
    </div>
    <p class="mt-1 text-[13px] text-suave">Aperte Enter para adicionar.</p>
    <p class="sr-only" aria-live="polite">{{ anuncio() }}</p>
  `,
  host: { class: 'block' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CampoEtiquetas), multi: true },
  ],
})
export class CampoEtiquetas implements ControlValueAccessor {
  /** id do <input> de digitação, para o <label for> de fora. */
  readonly idEntrada = input.required<string>();
  readonly placeholder = input('');
  readonly invalido = input(false);
  /** id da mensagem de erro, quando houver. */
  readonly descricao = input<string | null>(null);

  protected readonly tamanhoMaximo = TAMANHO_MAXIMO;
  protected readonly itens = signal<string[]>([]);
  protected readonly rascunho = signal('');
  protected readonly anuncio = signal('');
  protected readonly desabilitado = signal(false);

  private aoMudar: (valor: string[]) => void = () => {};
  protected aoTocar: () => void = () => {};

  protected adicionar(): void {
    const texto = this.rascunho().trim();
    this.rascunho.set('');
    if (!texto) return;

    const repetido = this.itens().some((i) => i.toLowerCase() === texto.toLowerCase());
    if (repetido) {
      this.anuncio.set(`${texto} já está na lista.`);
      return;
    }
    this.mudar([...this.itens(), texto]);
    this.anuncio.set(`${texto} adicionado.`);
  }

  protected remover(item: string): void {
    this.mudar(this.itens().filter((i) => i !== item));
    this.anuncio.set(`${item} removido.`);
    this.aoTocar();
  }

  protected removerUltimoSeVazio(): void {
    const ultimo = this.itens().at(-1);
    if (!this.rascunho() && ultimo) this.remover(ultimo);
  }

  private mudar(itens: string[]): void {
    this.itens.set(itens);
    this.aoMudar(itens);
  }

  writeValue(valor: string[] | null): void {
    this.itens.set(valor ?? []);
  }
  registerOnChange(fn: (valor: string[]) => void): void {
    this.aoMudar = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.aoTocar = fn;
  }
  setDisabledState(desabilitado: boolean): void {
    this.desabilitado.set(desabilitado);
  }
}
