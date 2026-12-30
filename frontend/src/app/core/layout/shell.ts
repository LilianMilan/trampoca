import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Botao } from '../../shared/ui/botao';
import { Logo } from '../../shared/ui/logo';
import { MenuConta } from './menu-conta';

interface ItemMenu {
  rota: string;
  texto: string;
  /** Outras rotas que fazem parte da mesma seção: o cartão da vaga é parte do Quadro. */
  secao?: string[];
  /** Desenho do ícone (atributo "d" dos <path> de um SVG 24x24). */
  icone: string[];
}

/** Moldura das telas logadas: barra no topo (desktop) ou embaixo (celular). */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, Botao, Logo, MenuConta],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly menu: ItemMenu[] = [
    { rota: '/inicio', texto: 'Início', icone: ['M3 11l9-7 9 7', 'M5 10v10h14V10'] },
    {
      rota: '/quadro',
      texto: 'Quadro',
      secao: ['/vagas/'],
      icone: ['M3 4h5v16H3z', 'M10 4h5v11h-5z', 'M17 4h4v7h-4z'],
    },
    {
      rota: '/perfil',
      texto: 'Perfil',
      icone: ['M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8', 'M4 21c1-4 4-6 8-6s7 2 8 6'],
    },
  ];

  /** 'page' na própria tela, 'true' dentro da seção (ex.: no cartão da vaga), null fora. */
  protected atual(item: ItemMenu): 'page' | 'true' | null {
    const caminho = this.url().split(/[?#]/)[0];
    if (caminho === item.rota) return 'page';
    return item.secao?.some((s) => caminho.startsWith(s)) ? 'true' : null;
  }
}
