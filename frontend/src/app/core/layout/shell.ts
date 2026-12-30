import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Botao } from '../../shared/ui/botao';
import { Logo } from '../../shared/ui/logo';
import { MenuConta } from './menu-conta';

interface ItemMenu {
  rota: string;
  texto: string;
  /** Desenho do ícone (atributo "d" dos <path> de um SVG 24x24). */
  icone: string[];
}

/** Moldura das telas logadas: barra no topo (desktop) ou embaixo (celular). */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Botao, Logo, MenuConta],
  templateUrl: './shell.html',
})
export class Shell {
  protected readonly menu: ItemMenu[] = [
    { rota: '/inicio', texto: 'Início', icone: ['M3 11l9-7 9 7', 'M5 10v10h14V10'] },
    {
      rota: '/quadro',
      texto: 'Quadro',
      icone: ['M3 4h5v16H3z', 'M10 4h5v11h-5z', 'M17 4h4v7h-4z'],
    },
    {
      rota: '/perfil',
      texto: 'Perfil',
      icone: ['M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8', 'M4 21c1-4 4-6 8-6s7 2 8 6'],
    },
  ];
}
