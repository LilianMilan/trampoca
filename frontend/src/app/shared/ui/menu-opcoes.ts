import { CdkMenu, CdkMenuItemRadio, CdkMenuTrigger } from '@angular/cdk/menu';
import { Component, computed, input, output } from '@angular/core';

export interface OpcaoMenu<T> {
  valor: T;
  texto: string;
}

/**
 * Escolha de uma opção numa lista, no lugar do <select> do navegador (que abre azul, no estilo
 * do sistema). Usa o menu do CDK: abre com Enter/Espaço, navega com as setas e fecha com Esc.
 * - aparencia "campo": branco, do tamanho dos outros campos (filtro do Quadro).
 * - aparencia "destaque": amarelo com sombra (etapa no Cartão da vaga).
 */
@Component({
  selector: 'app-menu-opcoes',
  imports: [CdkMenu, CdkMenuItemRadio, CdkMenuTrigger],
  host: { class: 'block' },
  template: `
    <button
      type="button"
      class="flex w-full items-center justify-between gap-3 text-left"
      [class]="
        aparencia() === 'campo'
          ? 'entrada'
          : 'min-h-11 rounded-campo border-2 border-preto bg-amarelo px-3.5 text-sm font-bold shadow-dura'
      "
      [attr.id]="idBotao()"
      [attr.aria-label]="rotulo() + ': ' + atual() + '. Trocar'"
      [cdkMenuTriggerFor]="lista"
    >
      <span class="truncate">{{ atual() }}</span>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        class="shrink-0"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <ng-template #lista>
      <div
        cdkMenu
        class="mt-1 flex min-w-48 flex-col rounded-marca border-2 border-preto bg-white p-1.5 shadow-dura"
      >
        @for (opcao of opcoes(); track opcao.valor) {
          <button
            cdkMenuItemRadio
            type="button"
            class="flex min-h-11 items-center gap-2 rounded-campo px-3 text-left text-sm font-semibold whitespace-nowrap hover:bg-creme focus:bg-amarelo focus:outline-none aria-checked:font-extrabold"
            [cdkMenuItemChecked]="opcao.valor === valor()"
            (cdkMenuItemTriggered)="escolher.emit(opcao.valor)"
          >
            <span aria-hidden="true" class="w-4">{{ opcao.valor === valor() ? '✓' : '' }}</span>
            {{ opcao.texto }}
          </button>
        }
      </div>
    </ng-template>
  `,
})
export class MenuOpcoes<T> {
  readonly opcoes = input.required<OpcaoMenu<T>[]>();
  readonly valor = input.required<T>();
  /** Nome do campo para o leitor de tela: "Filtrar por encaixe", "Etapa". */
  readonly rotulo = input.required<string>();
  readonly aparencia = input<'campo' | 'destaque'>('campo');
  /** id do botão, para um <label for> ou para os testes. */
  readonly idBotao = input<string | null>(null);

  readonly escolher = output<T>();

  protected readonly atual = computed(
    () => this.opcoes().find((o) => o.valor === this.valor())?.texto ?? '',
  );
}
