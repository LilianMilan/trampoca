import { juntar } from '../../core/encaixe/texto';
import { PerfilUsuario, SENIORIDADES } from '../../core/perfil/perfil';
import { Vaga } from '../../core/vagas/vaga';

export interface Colinha {
  /** Requisitos da vaga (sem os diferenciais). */
  pede: string[];
  /** O que bate com o perfil: puxe exemplos disso. */
  brilha: string[];
  /** O que falta ou é parcial, com uma dica honesta de como falar disso. */
  prepare: { tecnologia: string; dica: string }[];
  alertas: string[];
  perguntas: string[];
}

const PERGUNTAS_BASE = [
  'Como é o processo de code review do time?',
  'O que faria alguém se dar bem nos 3 primeiros meses?',
  'Quais são os próximos passos do processo?',
];

/**
 * Colinha por regras, sem IA: só reorganiza o que já está na análise da vaga.
 * Sem análise, sobram as perguntas para fazer.
 */
export function montarColinha(vaga: Vaga): Colinha {
  const analise = vaga.analise;
  const perguntas = [...PERGUNTAS_BASE];
  if (!analise) return { pede: [], brilha: [], prepare: [], alertas: [], perguntas };

  const { itens, detalhes } = analise;
  if (detalhes.modelo === 'hibrido') {
    perguntas.push('Os dias no escritório são fixos ou dá para escolher?');
  }
  if (detalhes.ingles) perguntas.push('Em que situações o inglês aparece no dia a dia?');

  return {
    pede: itens.filter((i) => !i.diferencial).map((i) => i.tecnologia),
    brilha: itens.filter((i) => i.status === 'bate').map((i) => i.tecnologia),
    prepare: itens
      .filter((i) => i.status !== 'bate')
      .map((i) => ({
        tecnologia: i.tecnologia,
        dica:
          i.status === 'parcial'
            ? `${i.motivo}: conte como o que você sabe se aplica aqui.`
            : 'Sem inventar: diga o que conhece de parecido e como aprenderia.',
      })),
    alertas: analise.alertas,
    perguntas,
  };
}

/**
 * Primeiro rascunho do pitch, montado só com dados do perfil e da vaga.
 * O que a gente não sabe fica entre [colchetes] para a pessoa completar: nada é inventado.
 */
export function pitchSugerido(perfil: PerfilUsuario | null, vaga: Vaga): string {
  const dados = perfil?.dados;
  const senioridade = SENIORIDADES.find((s) => s.valor === dados?.senioridade)?.texto;
  const cargo = [dados?.cargo || 'dev', senioridade?.toLowerCase()].filter(Boolean).join(' ');
  const anos = dados?.anos
    ? `, com ${dados.anos} ${dados.anos === 1 ? 'ano' : 'anos'} de experiência`
    : '';

  const queBatem = vaga.analise?.itens.filter((i) => i.status === 'bate').map((i) => i.tecnologia);
  const skills = (queBatem?.length ? queBatem : (dados?.skills ?? [])).slice(0, 3);
  const diaADia = skills.length
    ? `No dia a dia eu trabalho com ${juntar(skills)}` +
      (queBatem?.length ? `, que é o que a vaga da ${vaga.empresa} pede.` : '.')
    : 'No dia a dia eu trabalho com [suas principais tecnologias].';

  return [
    `Sou ${cargo}${anos}.`,
    diaADia,
    'Um resultado de que me orgulho: [conte um projeto seu, com um número].',
    `Quero trabalhar na ${vaga.empresa} porque [o que te atrai nessa vaga].`,
  ].join(' ');
}

/** Falando em ritmo calmo, cabem umas 150 palavras por minuto. */
export function segundosFalando(texto: string): number {
  const palavras = texto.trim().split(/\s+/).filter(Boolean).length;
  return Math.round((palavras / 150) * 60);
}
