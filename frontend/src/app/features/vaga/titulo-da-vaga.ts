import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Vagas } from '../../core/vagas/vagas';

/**
 * Título da aba do navegador: "Fintech Arara | Trampoca".
 * Fica fora da página para o import nas rotas não puxar a tela inteira (lazy loading).
 */
export const tituloDaVaga: ResolveFn<string> = (rota) => {
  const vaga = inject(Vagas).buscar(Number(rota.paramMap.get('id')));
  return vaga ? `${vaga.empresa} | Trampoca` : 'Vaga não encontrada | Trampoca';
};
