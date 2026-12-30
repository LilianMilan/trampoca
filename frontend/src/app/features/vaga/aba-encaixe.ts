import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { etiquetasDaVaga } from '../../core/encaixe/analisar-vaga';
import { Vaga } from '../../core/vagas/vaga';
import { DetalhesEncaixe } from '../../shared/encaixe/detalhes-encaixe';
import { VereditoEncaixe } from '../../shared/encaixe/veredito-encaixe';
import { Card } from '../../shared/ui/card';
import { EmBreve } from '../../shared/ui/em-breve';

@Component({
  selector: 'app-aba-encaixe',
  imports: [RouterLink, Card, EmBreve, DetalhesEncaixe, VereditoEncaixe],
  host: { class: 'flex flex-col gap-6' },
  template: `
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start">
      <app-veredito-encaixe
        [encaixe]="vaga().encaixe"
        [corte]="corte()"
        [analise]="vaga().analise"
      />

      @if (vaga().analise; as analise) {
        <div class="flex flex-col gap-3">
          @if (etiquetas().length) {
            <ul class="flex flex-wrap gap-1.5" aria-label="Detalhes da vaga">
              @for (e of etiquetas(); track e) {
                <li
                  class="rounded-full border-2 border-preto bg-white px-2.5 py-1 text-[13px] font-semibold"
                >
                  {{ e }}
                </li>
              }
            </ul>
          }
          <details appCard class="bg-white shadow-dura">
            <summary class="flex min-h-12 cursor-pointer items-center px-4 font-semibold">
              Ver o texto da vaga
            </summary>
            <p class="border-t-2 border-preto px-4 py-3 text-sm whitespace-pre-line">
              {{ analise.texto }}
            </p>
          </details>
        </div>
      } @else {
        <section appCard class="flex flex-col items-start gap-2 bg-bege p-5 shadow-dura">
          <h2 class="titulo text-xl">Análise detalhada indisponível</h2>
          <p class="text-[15px]">
            Esta vaga de exemplo não guarda o texto original, então não dá para mostrar o que bate e
            o que falta. Nas vagas que você analisar, tudo fica aqui.
          </p>
          <a routerLink="/analisar" class="min-h-11 content-center font-semibold underline"
            >Analisar uma vaga</a
          >
        </section>
      }
    </div>

    @if (vaga().analise; as analise) {
      <app-detalhes-encaixe [analise]="analise" />
    }

    <div class="flex flex-col gap-2 sm:flex-row">
      <app-em-breve>quanto pedir nessa vaga</app-em-breve>
      <app-em-breve>distância até o escritório</app-em-breve>
    </div>
  `,
})
export class AbaEncaixe {
  readonly vaga = input.required<Vaga>();
  readonly corte = input.required<number>();

  protected readonly etiquetas = computed(() => {
    const analise = this.vaga().analise;
    return analise ? etiquetasDaVaga(analise.detalhes) : [];
  });
}
