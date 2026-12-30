import { afterNextRender, Component, inject, Injector, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Vaga } from '../../core/vagas/vaga';
import { Vagas } from '../../core/vagas/vagas';
import { Botao } from '../../shared/ui/botao';
import { Campo } from '../../shared/ui/campo';
import { Card } from '../../shared/ui/card';
import { EmBreve } from '../../shared/ui/em-breve';
import { RespostaItem } from './resposta-item';

@Component({
  selector: 'app-aba-respostas',
  imports: [ReactiveFormsModule, Botao, Campo, Card, EmBreve, RespostaItem],
  host: {
    class: 'grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start',
  },
  templateUrl: './aba-respostas.html',
})
export class AbaRespostas {
  private readonly vagas = inject(Vagas);
  private readonly injector = inject(Injector);
  readonly vaga = input.required<Vaga>();

  protected readonly adicionando = signal(false);
  protected tentou = false;
  protected readonly form = inject(NonNullableFormBuilder).group({
    pergunta: ['', [Validators.required, Validators.pattern(/\S/)]],
    limite: [null as number | null, [Validators.min(1)]],
  });

  protected abrirFormulario(): void {
    this.adicionando.set(true);
    this.focarDepois('nova-pergunta');
  }

  protected cancelar(): void {
    this.form.reset();
    this.tentou = false;
    this.adicionando.set(false);
  }

  protected erro(campo: 'pergunta' | 'limite'): string | null {
    const c = this.form.controls[campo];
    if (!c.invalid || (!c.touched && !this.tentou)) return null;
    return campo === 'pergunta'
      ? 'Cola a pergunta do formulário.'
      : 'Use um número maior que zero.';
  }

  protected adicionar(): void {
    if (this.form.invalid) {
      this.tentou = true;
      this.form.markAllAsTouched();
      document
        .getElementById(this.form.controls.pergunta.invalid ? 'nova-pergunta' : 'limite')
        ?.focus();
      return;
    }
    const { pergunta, limite } = this.form.getRawValue();
    const nova = this.vagas.adicionarResposta(this.vaga().id, {
      pergunta: pergunta.trim(),
      texto: '',
      limite: limite || null,
    });
    this.cancelar();
    this.focarDepois(`resposta-${nova.id}`);
  }

  protected remover(respostaId: number): void {
    this.vagas.removerResposta(this.vaga().id, respostaId);
    this.focarDepois('botao-nova-pergunta');
  }

  /** Espera a tela ser desenhada de novo para levar o foco até o elemento. */
  private focarDepois(id: string): void {
    afterNextRender(() => document.getElementById(id)?.focus(), { injector: this.injector });
  }
}
