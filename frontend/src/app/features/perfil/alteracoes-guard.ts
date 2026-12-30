import { CanDeactivateFn } from '@angular/router';
import type { MeuPerfil } from './meu-perfil';

/** Avisa antes de sair do perfil com alterações que não foram salvas. */
export const alteracoesGuard: CanDeactivateFn<MeuPerfil> = (tela) =>
  !tela.temAlteracoes() || confirm('Você tem alterações que não foram salvas. Sair mesmo assim?');
