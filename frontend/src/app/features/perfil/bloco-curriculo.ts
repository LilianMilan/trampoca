import { Component, input, output, signal } from '@angular/core';
import { Curriculo } from '../../core/perfil/perfil';

const TAMANHO_MAXIMO_MB = 5;

/** Área de enviar o CV em PDF: clicar para escolher ou arrastar e soltar. */
@Component({
  selector: 'app-bloco-curriculo',
  template: `
    <input
      #arquivo
      id="arquivo-cv"
      type="file"
      accept="application/pdf,.pdf"
      class="peer sr-only"
      [disabled]="lendo()"
      [attr.aria-describedby]="erro() ? 'arquivo-cv-erro' : null"
      (change)="aoEscolher(arquivo)"
    />
    <div
      class="flex items-center gap-4 rounded-marca border-2 border-dashed border-preto bg-white p-4 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-preto lg:p-[18px]"
      [class.bg-amarelo!]="arrastando()"
      [class.flex-col]="!curriculo() && !lendo()"
      [class.py-8]="!curriculo() && !lendo()"
      [class.text-center]="!curriculo() && !lendo()"
      (dragover)="$event.preventDefault(); arrastando.set(true)"
      (dragleave)="arrastando.set(false)"
      (drop)="aoSoltar($event)"
    >
      <svg
        width="36"
        height="36"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
        aria-hidden="true"
        class="shrink-0"
      >
        <path d="M6 2h9l5 5v15H6z" />
        <path d="M14 2v6h6" />
      </svg>

      @if (lendo()) {
        <div class="flex min-w-0 flex-1 flex-col gap-2" role="status">
          <p class="font-bold">Lendo seu CV...</p>
          <div
            class="h-3 overflow-hidden rounded border-2 border-preto bg-creme"
            aria-hidden="true"
          >
            <div class="carregando h-full w-1/3 border-r-2 border-preto bg-amarelo"></div>
          </div>
        </div>
      } @else if (curriculo(); as cv) {
        <div class="min-w-0 flex-1">
          <p class="truncate font-bold">{{ cv.nomeArquivo }}</p>
          <p class="mt-0.5 text-sm text-suave">
            Lido em {{ dataCurta(cv.lidoEm) }}.
            <span class="hidden lg:inline">Solte outro PDF aqui para trocar.</span>
          </p>
        </div>
        <label
          for="arquivo-cv"
          class="flex min-h-11 shrink-0 cursor-pointer items-center rounded-campo border-2 border-preto bg-white px-3 text-[13px] font-semibold"
          >Trocar CV</label
        >
      } @else {
        <p class="font-bold">
          Solta seu CV aqui ou
          <label for="arquivo-cv" class="cursor-pointer underline">clica para escolher</label>
        </p>
        <p class="text-sm text-suave">PDF de até {{ tamanhoMaximoMb }} MB.</p>
      }
    </div>
    @if (erro(); as mensagem) {
      <p id="arquivo-cv-erro" class="mt-1.5 text-[13px] font-semibold" role="alert">
        <span aria-hidden="true">✕</span> {{ mensagem }}
      </p>
    }
  `,
  styles: `
    .carregando {
      animation: vai-e-volta 1.2s ease-in-out infinite alternate;
    }
    @keyframes vai-e-volta {
      from {
        transform: translateX(0);
      }
      to {
        transform: translateX(200%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .carregando {
        animation: none;
        width: 100%;
      }
    }
  `,
  host: { class: 'block' },
})
export class BlocoCurriculo {
  readonly curriculo = input<Curriculo | null>(null);
  readonly lendo = input(false);
  readonly escolheu = output<File>();

  protected readonly tamanhoMaximoMb = TAMANHO_MAXIMO_MB;
  protected readonly arrastando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected aoEscolher(campo: HTMLInputElement): void {
    const arquivo = campo.files?.[0];
    campo.value = ''; // permite escolher o mesmo arquivo de novo
    if (arquivo) this.validarEEnviar(arquivo);
  }

  protected aoSoltar(evento: DragEvent): void {
    evento.preventDefault();
    this.arrastando.set(false);
    const arquivo = evento.dataTransfer?.files[0];
    if (arquivo && !this.lendo()) this.validarEEnviar(arquivo);
  }

  protected dataCurta(data: Date): string {
    return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  }

  private validarEEnviar(arquivo: File): void {
    const ehPdf = arquivo.type === 'application/pdf' || arquivo.name.toLowerCase().endsWith('.pdf');
    if (!ehPdf) {
      this.erro.set('Esse arquivo não é PDF. Exporta o CV em PDF e tenta de novo.');
    } else if (arquivo.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
      this.erro.set(`O PDF passa de ${TAMANHO_MAXIMO_MB} MB. Tenta uma versão mais leve.`);
    } else {
      this.erro.set(null);
      this.escolheu.emit(arquivo);
    }
  }
}
