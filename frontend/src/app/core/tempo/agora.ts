import { InjectionToken } from '@angular/core';

/** Relógio do app. Nos testes, trocamos por uma data fixa para o resultado não mudar com o dia. */
export const AGORA = new InjectionToken<() => Date>('AGORA', {
  providedIn: 'root',
  factory: () => () => new Date(),
});

const UM_DIA = 24 * 60 * 60 * 1000;

function inicioDoDia(data: Date): number {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate()).getTime();
}

/** Dias de calendário entre hoje e a data: 0 = hoje, 1 = amanhã, -1 = ontem. */
export function diasAte(data: Date, agora: Date): number {
  return Math.round((inicioDoDia(data) - inicioDoDia(agora)) / UM_DIA);
}

/** Texto curto para um prazo: "hoje", "amanhã, 14h", "sexta", "atrasado", "12/01". */
export function quando(data: Date, agora: Date, comHora = false): string {
  const dias = diasAte(data, agora);
  let texto: string;

  if (dias < 0) return 'atrasado';
  if (dias === 0) texto = 'hoje';
  else if (dias === 1) texto = 'amanhã';
  else if (dias < 7) {
    texto = data.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0];
  } else {
    texto = data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  }

  if (!comHora) return texto;
  const minutos = data.getMinutes();
  return `${texto}, ${data.getHours()}h${minutos ? String(minutos).padStart(2, '0') : ''}`;
}

/** "03/12". */
export function dataCurta(data: Date): string {
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}
