import { Component, computed, input } from '@angular/core';
import { Analise } from '../../core/encaixe/analise';
import { resumirEncaixe } from '../../core/encaixe/analisar-vaga';
import { veredito } from '../../core/vagas/vaga';
import { Card } from '../ui/card';

/** O número grande do encaixe, o veredito e a barra. Usado no Analisar e no cartão da vaga. */
@Component({
  selector: 'app-veredito-encaixe',
  imports: [Card],
  host: { class: 'block' },
  template: `
    <section
      appCard
      class="flex h-full flex-col gap-3 bg-white p-5 shadow-dura-lg"
      aria-labelledby="titulo-veredito"
    >
      <h2 id="titulo-veredito" class="sr-only">Veredito</h2>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="titulo contorno text-[72px] leading-none lg:text-[88px]">
          {{ encaixe() }}%<span class="sr-only"> de encaixe</span>
        </p>
        <span
          class="rounded-full border-2 border-preto px-3.5 py-2 text-[15px] font-bold"
          [class]="vale() ? 'bg-amarelo' : 'bg-bege'"
        >
          {{ vale() ? 'Vale se candidatar' : 'Encaixe baixo' }}
        </span>
      </div>
      <div
        class="h-[18px] overflow-hidden rounded border-2 border-preto bg-creme"
        aria-hidden="true"
      >
        <div class="h-full border-r-2 border-preto bg-rosa" [style.width.%]="encaixe()"></div>
      </div>
      @if (resumo(); as resumo) {
        <p class="text-[15px]">{{ resumo }}</p>
      }
      <p class="text-[13px] text-suave">Seu corte é {{ corte() }}%. Dá para mudar no perfil.</p>
    </section>
  `,
})
export class VereditoEncaixe {
  readonly encaixe = input.required<number>();
  readonly corte = input.required<number>();
  /** Sem a análise completa, mostra só o número e o veredito. */
  readonly analise = input<Analise | undefined>();

  protected readonly vale = computed(() => veredito(this.encaixe(), this.corte()) === 'vale');
  protected readonly resumo = computed(() => {
    const analise = this.analise();
    return analise ? resumirEncaixe(analise, this.corte()) : null;
  });
}
