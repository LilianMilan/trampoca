import type { Analise } from '../encaixe/analise';

export const ETAPAS = [
  { id: 'quero-aplicar', nome: 'Quero aplicar' },
  { id: 'candidatei', nome: 'Candidatei' },
  { id: 'em-conversa', nome: 'Em conversa' },
  { id: 'entrevista', nome: 'Entrevista' },
  { id: 'proposta', nome: 'Proposta' },
  { id: 'encerrada', nome: 'Encerrada' },
] as const;

export type Etapa = (typeof ETAPAS)[number]['id'];

export interface Lembrete {
  titulo: string;
  data: Date;
  /** false quando só o dia importa ("prazo: sexta"). */
  comHora: boolean;
}

export interface Vaga {
  id: number;
  empresa: string;
  cargo: string;
  etapa: Etapa;
  /** % de encaixe com o perfil, de 0 a 100. */
  encaixe: number;
  analisadaEm: Date;
  lembretes: Lembrete[];
  /** Resultado guardado da análise, para a aba Encaixe do cartão. */
  analise?: Analise;
}

/** Corte padrão do veredito. Depois vai vir das preferências do perfil. */
export const CORTE_PADRAO = 65;

export type Veredito = 'vale' | 'baixo';

export function veredito(encaixe: number, corte = CORTE_PADRAO): Veredito {
  return encaixe >= corte ? 'vale' : 'baixo';
}
