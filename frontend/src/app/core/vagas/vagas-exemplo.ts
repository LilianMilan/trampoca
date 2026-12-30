import { Etapa, Lembrete, Vaga } from './vaga';

/**
 * Dados FICTÍCIOS para as telas enquanto a API não existe.
 * As datas são relativas a hoje, para o Início sempre ter algo "pra fazer hoje".
 */
export function vagasDeExemplo(agora: Date): Vaga[] {
  const dia = (dias: number, hora = 0) =>
    new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + dias, hora);
  const lembrete = (titulo: string, dias: number, hora?: number): Lembrete => ({
    titulo,
    data: dia(dias, hora ?? 0),
    comHora: hora !== undefined,
  });
  const vaga = (
    id: number,
    empresa: string,
    cargo: string,
    etapa: Etapa,
    encaixe: number,
    analisadaHaDias: number,
    lembretes: Lembrete[] = [],
  ): Vaga => ({
    id,
    empresa,
    cargo,
    etapa,
    encaixe,
    analisadaEm: dia(-analisadaHaDias),
    lembretes,
  });

  return [
    vaga(1, 'Agro Jatobá', 'Dev Angular Pleno', 'quero-aplicar', 69, 0),
    vaga(2, 'Banco Caju', 'Front-end Pleno', 'quero-aplicar', 41, 1),
    vaga(3, 'Mercado Ingá', 'Front-end Sênior', 'quero-aplicar', 66, 2),
    vaga(4, 'Fintech Arara', 'Dev Front-end Pleno', 'candidatei', 78, 18, [
      lembrete('Mandar follow-up para a Ana', 0),
    ]),
    vaga(5, 'Edtech Murici', 'Dev Full Stack', 'candidatei', 71, 10, [
      lembrete('Follow-up com o RH', 2),
    ]),
    vaga(6, 'Logística Pequi', 'Dev Angular', 'em-conversa', 74, 12, [
      lembrete('Retorno do RH', 4),
    ]),
    vaga(7, 'Loja Pitanga', 'Dev Angular', 'entrevista', 82, 15, [
      lembrete('Entrevista técnica', 1, 14),
    ]),
    vaga(8, 'Saúde Ipê', 'Dev Full Stack', 'entrevista', 70, 20, [
      lembrete('Prazo do teste técnico', 3),
    ]),
    vaga(9, 'Seguros Baru', 'Front-end Pleno', 'encerrada', 58, 30),
    vaga(10, 'Mídia Umbu', 'Dev Angular', 'encerrada', 67, 25),
  ];
}
