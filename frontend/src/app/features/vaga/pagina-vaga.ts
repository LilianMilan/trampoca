import { Component, computed, inject, input, signal } from '@angular/core';
import { CdkMenu, CdkMenuItemRadio, CdkMenuTrigger } from '@angular/cdk/menu';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Perfis } from '../../core/perfil/perfis';
import { ETAPAS, Etapa, veredito } from '../../core/vagas/vaga';
import { Vagas } from '../../core/vagas/vagas';
import { AbaAcompanhamento } from './aba-acompanhamento';
import { AbaEncaixe } from './aba-encaixe';
import { AbaEntrevista } from './aba-entrevista';
import { AbaRespostas } from './aba-respostas';

export const ABAS = [
  { id: 'encaixe', nome: 'Encaixe' },
  { id: 'respostas', nome: 'Respostas' },
  { id: 'acompanhamento', nome: 'Acompanhamento' },
  { id: 'entrevista', nome: 'Entrevista' },
] as const;

export type Aba = (typeof ABAS)[number]['id'];

@Component({
  selector: 'app-pagina-vaga',
  imports: [
    RouterLink,
    CdkMenu,
    CdkMenuItemRadio,
    CdkMenuTrigger,
    AbaEncaixe,
    AbaRespostas,
    AbaAcompanhamento,
    AbaEntrevista,
  ],
  templateUrl: './pagina-vaga.html',
})
export class PaginaVaga {
  private readonly vagas = inject(Vagas);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);
  protected readonly corte = inject(Perfis).corte;

  /** Vêm da URL: /vagas/:id?aba=respostas (withComponentInputBinding). */
  readonly id = input.required<string>();
  readonly aba = input<string>();

  protected readonly abas = ABAS;
  protected readonly etapas = ETAPAS;
  protected readonly anuncio = signal('');

  protected readonly vaga = computed(() => this.vagas.buscar(Number(this.id())));

  /** Sem aba na URL, abre a que mais ajuda na etapa: em entrevista, a colinha. */
  protected readonly abaAberta = computed<Aba>(() => {
    const pedida = ABAS.find((a) => a.id === this.aba());
    if (pedida) return pedida.id;
    return this.vaga()?.etapa === 'entrevista' ? 'entrevista' : 'encaixe';
  });

  protected readonly nomeDaEtapa = computed(
    () => ETAPAS.find((e) => e.id === this.vaga()?.etapa)?.nome ?? '',
  );

  protected readonly vale = computed(() => {
    const vaga = this.vaga();
    return !!vaga && veredito(vaga.encaixe, this.corte()) === 'vale';
  });

  protected abrir(aba: Aba): void {
    // replaceUrl: trocar de aba não enche o botão "voltar" do navegador.
    this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: { aba },
      replaceUrl: true,
    });
  }

  protected alternarAba(direcao: 1 | -1): void {
    const i = ABAS.findIndex((a) => a.id === this.abaAberta());
    const proxima = ABAS[(i + direcao + ABAS.length) % ABAS.length].id;
    this.abrir(proxima);
    document.getElementById(`aba-${proxima}`)?.focus();
  }

  protected mudarEtapa(etapa: Etapa): void {
    const vaga = this.vaga();
    if (!vaga || vaga.etapa === etapa) return;
    this.vagas.mover(vaga.id, etapa);
    this.anuncio.set(`${vaga.empresa} foi para ${ETAPAS.find((e) => e.id === etapa)?.nome}.`);
  }
}
