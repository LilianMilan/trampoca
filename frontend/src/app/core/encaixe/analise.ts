import { ModeloTrabalho, NivelIngles, Senioridade } from '../perfil/perfil';

export type StatusItem = 'bate' | 'parcial' | 'falta';

export interface ItemEncaixe {
  tecnologia: string;
  status: StatusItem;
  motivo: string;
  /** A vaga cita como diferencial, não como requisito. Pesa a metade. */
  diferencial: boolean;
}

export interface DetalhesVaga {
  modelo: ModeloTrabalho | null;
  diasPresenciais: number | null;
  cidade: string | null;
  regime: 'CLT' | 'PJ' | 'CLT ou PJ' | null;
  salario: { min: number; max: number } | null;
  ingles: NivelIngles | null;
  senioridade: Senioridade | null;
  anosMinimos: number | null;
}

export interface Analise {
  /** Palpites a partir do texto. A pessoa confere antes de salvar. */
  cargoSugerido: string;
  empresaSugerida: string;
  /** % de 0 a 100. */
  encaixe: number;
  itens: ItemEncaixe[];
  alertas: string[];
  detalhes: DetalhesVaga;
  texto: string;
}
