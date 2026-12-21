import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const autenticadoGuard: CanActivateFn = () =>
  inject(Auth).autenticado() || inject(Router).createUrlTree(['/entrar']);
