export type Senioridade = 'junior' | 'pleno' | 'senior';
export type ModeloTrabalho = 'remoto' | 'hibrido' | 'presencial';
export type NivelIngles = 'basico' | 'intermediario' | 'avancado' | 'fluente';

export interface Opcao<T> {
  valor: T;
  texto: string;
}

export const SENIORIDADES: Opcao<Senioridade>[] = [
  { valor: 'junior', texto: 'Júnior' },
  { valor: 'pleno', texto: 'Pleno' },
  { valor: 'senior', texto: 'Sênior' },
];

export const MODELOS_TRABALHO: Opcao<ModeloTrabalho>[] = [
  { valor: 'remoto', texto: 'Remoto' },
  { valor: 'hibrido', texto: 'Híbrido' },
  { valor: 'presencial', texto: 'Presencial' },
];

export const NIVEIS_INGLES: Opcao<NivelIngles>[] = [
  { valor: 'basico', texto: 'Básico' },
  { valor: 'intermediario', texto: 'Intermediário' },
  { valor: 'avancado', texto: 'Avançado' },
  { valor: 'fluente', texto: 'Fluente' },
];

export const DIAS_PRESENCIAIS: Opcao<number>[] = [1, 2, 3, 4, 5].map((n) => ({
  valor: n,
  texto: String(n),
}));

export interface Curriculo {
  nomeArquivo: string;
  lidoEm: Date;
}

/** O que sai do CV. Tudo editável pela pessoa. */
export interface DadosProfissionais {
  senioridade: Senioridade | null;
  anos: number | null;
  cargo: string;
  skills: string[];
}

export interface Preferencias {
  /** Em reais por mês. */
  pretensaoClt: number | null;
  pretensaoPj: number | null;
  modelos: ModeloTrabalho[];
  cidades: string[];
  maxDiasPresenciais: number | null;
  ingles: NivelIngles | null;
  /** % mínimo para o veredito "Vale se candidatar". */
  corte: number;
}

export interface PerfilUsuario {
  curriculo: Curriculo | null;
  dados: DadosProfissionais;
  preferencias: Preferencias;
}
