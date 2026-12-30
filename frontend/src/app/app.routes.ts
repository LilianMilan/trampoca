import { Routes } from '@angular/router';
import { autenticadoGuard } from './core/auth/autenticado-guard';
import { Shell } from './core/layout/shell';
import { perfilCompletoGuard, semPerfilGuard } from './core/perfil/perfil-guards';
import { alteracoesGuard } from './features/perfil/alteracoes-guard';

const emConstrucao = () =>
  import('./features/em-construcao/em-construcao').then((m) => m.EmConstrucao);

export const routes: Routes = [
  {
    path: 'entrar',
    title: 'Entrar | Trampoca',
    loadComponent: () => import('./features/entrar/entrar').then((m) => m.Entrar),
  },
  {
    path: 'boas-vindas',
    title: 'Boas-vindas | Trampoca',
    canActivate: [autenticadoGuard, semPerfilGuard],
    loadComponent: () => import('./features/boas-vindas/boas-vindas').then((m) => m.BoasVindas),
  },
  {
    path: '',
    component: Shell,
    canActivate: [autenticadoGuard, perfilCompletoGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      {
        path: 'inicio',
        title: 'Início | Trampoca',
        loadComponent: () => import('./features/inicio/inicio').then((m) => m.Inicio),
      },
      {
        path: 'perfil',
        title: 'Meu perfil | Trampoca',
        loadComponent: () => import('./features/perfil/meu-perfil').then((m) => m.MeuPerfil),
        canDeactivate: [alteracoesGuard],
      },
      {
        path: 'analisar',
        title: 'Analisar vaga | Trampoca',
        loadComponent: () => import('./features/analisar/analisar').then((m) => m.Analisar),
      },
      {
        path: 'quadro',
        title: 'Quadro | Trampoca',
        loadComponent: () => import('./features/quadro/quadro').then((m) => m.Quadro),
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
