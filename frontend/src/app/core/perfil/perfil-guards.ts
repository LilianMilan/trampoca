import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Perfis } from './perfis';

/** Sem perfil, a pessoa passa primeiro pelo onboarding. */
export const perfilCompletoGuard: CanActivateFn = () =>
  inject(Perfis).completo() || inject(Router).createUrlTree(['/boas-vindas']);

/** Quem já tem perfil não volta para o onboarding. */
export const semPerfilGuard: CanActivateFn = () =>
  !inject(Perfis).completo() || inject(Router).createUrlTree(['/inicio']);
