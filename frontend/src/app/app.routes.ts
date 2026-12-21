import { Routes } from '@angular/router';
import { autenticadoGuard } from './core/auth/autenticado-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'entrar',
    title: 'Entrar | Trampoca',
    loadComponent: () => import('./features/entrar/entrar').then((m) => m.Entrar),
  },
  {
    path: 'inicio',
    title: 'Início | Trampoca',
    canActivate: [autenticadoGuard],
    loadComponent: () => import('./features/inicio/inicio').then((m) => m.Inicio),
  },
  { path: '**', redirectTo: 'inicio' },
];
