import { Clipboard } from '@angular/cdk/clipboard';
import { Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Resposta } from '../../core/vagas/vaga';
import { Vagas } from '../../core/vagas/vagas';
import { EstadoSalvar, salvarAoDigitar } from '../../shared/forms/salvar-ao-digitar';
import { Card } from '../../shared/ui/card';

/** Uma pergunta do formulário com a resposta, o contador de caracteres e os botões. */
@Component({
  selector: 'app-resposta-item',
  imports: [ReactiveFormsModule, Card],
  template: `
    <article appCard class="flex flex-col gap-2.5 bg-white p-4 shadow-dura">
      <label class="text-[15px] font-bold" [for]="campoId()">{{ resposta().pergunta }}</label>
      <textarea
        class="entrada min-h-32 resize-y leading-relaxed [field-sizing:content]"
        placeholder="Escreva sua resposta. Conte um fato seu, com número quando der."
        [id]="campoId()"
        [formControl]="texto"
        [attr.aria-invalid]="passou() > 0"
        [attr.aria-describedby]="campoId() + '-contador'"
      ></textarea>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p
          class="rounded-full border-2 border-preto px-2.5 py-0.5 text-[13px] font-bold"
          [class]="passou() > 0 ? 'bg-rosa-claro' : 'bg-creme'"
          [id]="campoId() + '-contador'"
        >
          {{ caracteres() }}{{ resposta().limite ? ' / ' + resposta().limite : '' }} caracteres
          @if (passou() > 0) {
            · passou {{ passou() }}
          }
        </p>
        <div class="flex items-center gap-2">
          <span class="text-[13px] text-suave">{{
            estado() === 'pendente' ? 'Salvando...' : 'Salvo'
          }}</span>
          <button
            type="button"
            class="min-h-10 rounded-campo border-2 border-preto bg-white px-3 text-[13px] font-semibold hover:bg-creme disabled:opacity-50"
            [disabled]="!caracteres()"
            (click)="copiar()"
          >
            {{ copiado() ? 'Copiado!' : 'Copiar' }}
          </button>
          <button
            type="button"
            class="min-h-10 px-2 text-[13px] font-semibold underline"
            [attr.aria-label]="'Remover a pergunta: ' + resposta().pergunta"
            (click)="aoRemover()"
          >
            Remover
          </button>
        </div>
      </div>
      <p class="sr-only" aria-live="polite">{{ copiado() ? 'Resposta copiada.' : '' }}</p>
    </article>
  `,
})
export class RespostaItem {
  private readonly vagas = inject(Vagas);
  private readonly clipboard = inject(Clipboard);
  private readonly destroyRef = inject(DestroyRef);

  readonly vagaId = input.required<number>();
  readonly resposta = input.required<Resposta>();
  readonly remover = output<void>();

  protected readonly texto = new FormControl('', { nonNullable: true });
  protected readonly caracteres = signal(0);
  protected readonly copiado = signal(false);
  protected estado!: () => EstadoSalvar;

  protected readonly campoId = computed(() => `resposta-${this.resposta().id}`);
  protected readonly passou = computed(() => {
    const limite = this.resposta().limite;
    return limite ? Math.max(0, this.caracteres() - limite) : 0;
  });

  ngOnInit(): void {
    this.texto.setValue(this.resposta().texto);
    this.caracteres.set(this.texto.value.length);
    this.texto.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.caracteres.set(v.length));
    this.estado = salvarAoDigitar(
      this.texto,
      (v) => this.vagas.salvarResposta(this.vagaId(), this.resposta().id, v),
      this.destroyRef,
    );
  }

  protected copiar(): void {
    if (!this.clipboard.copy(this.texto.value)) return;
    this.copiado.set(true);
    setTimeout(() => this.copiado.set(false), 2000);
  }

  protected aoRemover(): void {
    if (this.texto.value.trim() && !confirm('Remover esta pergunta e a resposta?')) return;
    this.remover.emit();
  }
}
