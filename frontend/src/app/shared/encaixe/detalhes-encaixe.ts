import { Component, computed, input } from '@angular/core';
import { Analise, StatusItem } from '../../core/encaixe/analise';
import { Card } from '../ui/card';

const COLUNAS: { status: StatusItem; titulo: string; marca: string; vazio: string }[] = [
  { status: 'bate', titulo: 'Bate', marca: '✓', vazio: 'Nada bate ainda.' },
  { status: 'parcial', titulo: 'Parcial', marca: '~', vazio: 'Nada parcial.' },
  { status: 'falta', titulo: 'Falta', marca: '✕', vazio: 'Não falta nada.' },
];

/** Alertas e as colunas Bate / Parcial / Falta. Usado no Analisar e no cartão da vaga. */
@Component({
  selector: 'app-detalhes-encaixe',
  imports: [Card],
  host: { class: 'flex flex-col gap-6' },
  templateUrl: './detalhes-encaixe.html',
})
export class DetalhesEncaixe {
  readonly analise = input.required<Analise>();

  protected readonly colunas = computed(() =>
    COLUNAS.map((c) => ({
      ...c,
      itens: this.analise().itens.filter((i) => i.status === c.status),
    })),
  );
}
