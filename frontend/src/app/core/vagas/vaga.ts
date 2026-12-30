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

/** Pergunta de formulário de candidatura e a resposta da pessoa. */
export interface Resposta {
  id: number;
  pergunta: string;
  texto: string;
  /** Limite de caracteres do formulário, quando existe. */
  limite: number | null;
}

export interface Recrutador {
  id: number;
  nome: string;
  /** "Tech Recruiter", "Gestora do time"... */
  papel: string;
  /** E-mail, telefone ou link. Texto livre. */
  contato: string;
}

/** Algo que já aconteceu no processo, para a linha do tempo. */
export interface Evento {
  titulo: string;
  data: Date;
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
  respostas: Resposta[];
  recrutadores: Recrutador[];
  /** Do mais antigo para o mais novo. */
  linhaDoTempo: Evento[];
  notas: string;
  /** null enquanto a pessoa não escreveu o dela: a tela sugere um a partir do perfil. */
  pitch: string | null;
}

/** O que entra na linha do tempo quando a vaga chega em cada etapa. */
export const EVENTO_DA_ETAPA: Record<Etapa, string> = {
  'quero-aplicar': 'Voltou para Quero aplicar',
  candidatei: 'Candidatura enviada',
  'em-conversa': 'Começou a conversa com a empresa',
  entrevista: 'Foi para entrevista',
  proposta: 'Recebeu proposta',
  encerrada: 'Processo encerrado',
};

/** Corte padrão do veredito. Depois vai vir das preferências do perfil. */
export const CORTE_PADRAO = 65;

export type Veredito = 'vale' | 'baixo';

export function veredito(encaixe: number, corte = CORTE_PADRAO): Veredito {
  return encaixe >= corte ? 'vale' : 'baixo';
}
