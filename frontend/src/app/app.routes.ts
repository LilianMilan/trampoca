import { Routes } from '@angular/router';
import { autenticadoGuard } from './core/auth/autenticado-guard';
import { Shell } from './core/layout/shell';

const emConstrucao = () =>
  import('./features/em-construcao/em-construcao').then((m) => m.EmConstrucao);

export const routes: Routes = [
  {
    path: 'entrar',
    title: 'Entrar | Trampoca',
    loadComponent: () => import('./features/entrar/entrar').then((m) => m.Entrar),
  },
  {
    path: '',
    component: Shell,
    canActivate: [autenticadoGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      {
        path: 'inicio',
        title: 'Início | Trampoca',
        loadComponent: () => import('./features/inicio/inicio').then((m) => m.Inicio),
      },
      {
        path: 'analisar',
        title: 'Analisar vaga | Trampoca',
        loadComponent: emConstrucao,
        data: { tela: 'Analisar vaga' },
      },
      {
        path: 'quadro',
        title: 'Quadro | Trampoca',
        loadComponent: emConstrucao,
        data: { tela: 'Quadro' },
      },
      {
        path: 'perfil',
        title: 'Meu perfil | Trampoca',
        loadComponent: emConstrucao,
        data: { tela: 'Meu perfil' },
      },
      {
        path: 'vagas/:id',
        title: 'Vaga | Trampoca',
        loadComponent: emConstrucao,
        data: { tela: 'Cartão da vaga' },
      },
    ],
  },
  { path: '**', redirectTo: 'inicio' },
];
