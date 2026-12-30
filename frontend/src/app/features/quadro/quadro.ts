import { Component, computed, inject, signal } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDragPlaceholder,
  CdkDropList,
  CdkDropListGroup,
} from '@angular/cdk/drag-drop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { normalizar } from '../../core/encaixe/texto';
import { Perfis } from '../../core/perfil/perfis';
import { AGORA, diasAte, quando } from '../../core/tempo/agora';
import { ETAPAS, Etapa, Vaga, veredito } from '../../core/vagas/vaga';
import { Vagas } from '../../core/vagas/vagas';
import { Botao } from '../../shared/ui/botao';
import { MenuOpcoes, OpcaoMenu } from '../../shared/ui/menu-opcoes';
import { CartaoInfo, CartaoVaga } from './cartao-vaga';

type Filtro = 'todas' | 'vale';

@Component({
  selector: 'app-quadro',
  imports: [
    MenuOpcoes,
    RouterLink,
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
    CdkDragPlaceholder,
    CdkScrollable,
    Botao,
    CartaoVaga,
  ],
  templateUrl: './quadro.html',
  styleUrl: './quadro.css',
})
export class Quadro {
  private readonly vagas = inject(Vagas);
  private readonly agora = inject(AGORA);
  protected readonly corte = inject(Perfis).corte;

  /** No desktop, colunas lado a lado com arrastar; no celular, uma etapa por vez. */
  protected readonly desktop = toSignal(
    inject(BreakpointObserver)
      .observe('(min-width: 1024px)')
      .pipe(map((r) => r.matches)),
    { initialValue: false },
  );

  protected readonly busca = signal('');
  protected readonly filtro = signal<Filtro>('todas');
  protected readonly filtros = computed<OpcaoMenu<Filtro>[]>(() => [
    { valor: 'todas', texto: 'Todo encaixe' },
    { valor: 'vale', texto: `Só o que vale (${this.corte()}% ou mais)` },
  ]);
  protected readonly etapaAberta = signal<Etapa>('candidatei');
  protected readonly anuncio = signal('');
  protected readonly vazio = computed(() => this.vagas.lista().length === 0);

  private readonly visiveis = computed(() => {
    const termo = normalizar(this.busca().trim());
    const corte = this.corte();
    return this.vagas
      .lista()
      .filter((v) => !termo || normalizar(`${v.empresa} ${v.cargo}`).includes(termo))
      .filter((v) => this.filtro() === 'todas' || veredito(v.encaixe, corte) === 'vale');
  });

  protected readonly colunas = computed(() => {
    const visiveis = this.visiveis();
    return ETAPAS.map((etapa) => {
      const cartoes = visiveis.filter((v) => v.etapa === etapa.id).map((v) => this.paraCartao(v));
      return { ...etapa, cartoes };
    });
  });

  protected readonly colunaAberta = computed(() =>
    this.colunas().find((c) => c.id === this.etapaAberta())!,
  );

  protected readonly filtrando = computed(() => !!this.busca().trim() || this.filtro() !== 'todas');

  protected mover(cartao: CartaoInfo, etapa: Etapa, antesDe: number | null = null): void {
    this.vagas.mover(cartao.id, etapa, antesDe);
    const nome = ETAPAS.find((e) => e.id === etapa)!.nome;
    this.anuncio.set(`${cartao.empresa} foi para ${nome}.`);
  }

  /** Ao soltar: descobre o cartão que ficou logo depois, para guardar a posição certa. */
  protected soltar(
    evento: CdkDragDrop<CartaoInfo[], CartaoInfo[], CartaoInfo>,
    etapa: Etapa,
  ): void {
    const cartao = evento.item.data;
    const mesmaColuna = evento.previousContainer === evento.container;
    if (mesmaColuna && evento.previousIndex === evento.currentIndex) return;

    const restantes = evento.container.data.filter((c) => c.id !== cartao.id);
    const antesDe = restantes[evento.currentIndex]?.id ?? null;
    this.mover(cartao, etapa, antesDe);
  }

  protected alternarAba(direcao: 1 | -1): void {
    const i = ETAPAS.findIndex((e) => e.id === this.etapaAberta());
    const proxima = ETAPAS[(i + direcao + ETAPAS.length) % ETAPAS.length].id;
    this.etapaAberta.set(proxima);
    document.getElementById(`aba-${proxima}`)?.focus();
  }

  private paraCartao(v: Vaga): CartaoInfo {
    const agora = this.agora();
    const proximo = [...v.lembretes]
      .filter((l) => diasAte(l.data, agora) >= -7)
      .sort((a, b) => a.data.getTime() - b.data.getTime())[0];
    const urgente = !!proximo && diasAte(proximo.data, agora) <= 0 && v.etapa !== 'encerrada';

    let rodape: string;
    if (v.etapa === 'encerrada') rodape = 'Encerrada';
    else if (proximo) rodape = `${proximo.titulo}: ${quando(proximo.data, agora, proximo.comHora)}`;
    else {
      const dias = diasAte(agora, v.analisadaEm);
      rodape =
        dias === 0
          ? 'Analisada hoje'
          : dias === 1
            ? 'Analisada ontem'
            : `Analisada há ${dias} dias`;
    }

    return {
      id: v.id,
      empresa: v.empresa,
      cargo: v.cargo,
      etapa: v.etapa,
      encaixe: v.encaixe,
      vale: veredito(v.encaixe, this.corte()) === 'vale',
      rodape,
      urgente,
    };
  }
}
