import { analisarVaga } from '../encaixe/analisar-vaga';
import { perfilDeExemplo } from '../perfil/perfil-exemplo';
import { TEXTOS_DE_EXEMPLO } from './textos-exemplo';
import { ETAPAS, Etapa, EVENTO_DA_ETAPA, Evento, Lembrete, Vaga } from './vaga';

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

  /** Uma etapa por evento, com as datas espalhadas entre a análise e hoje. */
  const linhaDoTempo = (etapa: Etapa, analisadaHaDias: number): Evento[] => {
    const indice = ETAPAS.findIndex((e) => e.id === etapa);
    const etapas: Etapa[] =
      etapa === 'encerrada'
        ? ['candidatei', 'encerrada']
        : ETAPAS.slice(1, indice + 1).map((e) => e.id);
    return [
      { titulo: 'Vaga analisada', data: dia(-analisadaHaDias) },
      ...etapas.map((e, i) => ({
        titulo: EVENTO_DA_ETAPA[e],
        data: dia(-Math.round(analisadaHaDias * (1 - (i + 1) / (etapas.length + 1)))),
      })),
    ];
  };

  const perfil = perfilDeExemplo(agora);

  /** O % do cartão sai da análise do texto fictício, como numa vaga de verdade. */
  const vaga = (
    id: number,
    empresa: string,
    cargo: string,
    etapa: Etapa,
    analisadaHaDias: number,
    lembretes: Lembrete[] = [],
  ): Vaga => {
    const analise = analisarVaga(TEXTOS_DE_EXEMPLO[id], perfil)!;
    return {
      id,
      empresa,
      cargo,
      etapa,
      encaixe: analise.encaixe,
      analisadaEm: dia(-analisadaHaDias),
      lembretes,
      analise,
      respostas: [],
      recrutadores: [],
      linhaDoTempo: linhaDoTempo(etapa, analisadaHaDias),
      notas: '',
      pitch: null,
    };
  };

  // A Fintech Arara é a vaga mais completa do exemplo: também tem respostas e recrutadora.
  const arara: Vaga = {
    ...vaga(4, 'Fintech Arara', 'Dev Front-end Pleno', 'candidatei', 18, [
      lembrete('Mandar follow-up para a Ana', 0),
    ]),
    respostas: [
      {
        id: 1,
        pergunta: 'Por que você quer trabalhar na Arara?',
        texto:
          'Uso o app de vocês e gosto de como explicam as taxas sem letra miúda. Quero trazer ' +
          'meus anos de Angular para um produto que mexe com o dinheiro das pessoas, com ' +
          'cuidado em acessibilidade e testes.',
        limite: 500,
      },
      {
        id: 2,
        pergunta: 'Conte um desafio técnico que você resolveu.',
        texto:
          'No último emprego, a tela de pedidos levava 8 segundos para abrir. Troquei a lista ' +
          'por paginação virtual, mudei a detecção de mudanças para OnPush e criei cache no ' +
          'interceptor. A tela passou a abrir em 1 segundo e o time adotou o mesmo padrão em ' +
          'outras três telas. Também escrevi testes para os casos que mais quebravam, o que ' +
          'deixou o time mais tranquilo para mexer nessa parte do código. No fim, o suporte ' +
          'parou de receber reclamação de lentidão, e o caso virou exemplo no onboarding de ' +
          'gente nova no time de front-end da empresa.',
        limite: 500,
      },
    ],
    recrutadores: [{ id: 1, nome: 'Ana Souza', papel: 'Tech Recruiter', contato: 'LinkedIn' }],
    notas: 'Falei com a Ana pelo LinkedIn. Ela disse que o retorno sai em até 2 semanas.',
  };

  return [
    vaga(1, 'Agro Jatobá', 'Dev Angular Pleno', 'quero-aplicar', 0),
    vaga(2, 'Banco Caju', 'Front-end Pleno', 'quero-aplicar', 1),
    vaga(3, 'Mercado Ingá', 'Front-end Sênior', 'quero-aplicar', 2),
    arara,
    vaga(5, 'Edtech Murici', 'Dev Full Stack', 'candidatei', 10, [
      lembrete('Follow-up com o RH', 2),
    ]),
    vaga(6, 'Logística Pequi', 'Dev Angular', 'em-conversa', 12, [lembrete('Retorno do RH', 4)]),
    vaga(7, 'Loja Pitanga', 'Dev Angular', 'entrevista', 15, [
      lembrete('Entrevista técnica', 1, 14),
    ]),
    vaga(8, 'Saúde Ipê', 'Dev Full Stack', 'entrevista', 20, [
      lembrete('Prazo do teste técnico', 3),
    ]),
    vaga(9, 'Seguros Baru', 'Front-end Pleno', 'encerrada', 30),
    vaga(10, 'Mídia Umbu', 'Dev Angular', 'encerrada', 25),
  ];
}
