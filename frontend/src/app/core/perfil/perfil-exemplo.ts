import { DadosProfissionais, PerfilUsuario } from './perfil';

/** O que a leitura SIMULADA do CV devolve, até a IA existir. */
export function dadosDeExemplo(): DadosProfissionais {
  return {
    senioridade: 'pleno',
    anos: 5,
    cargo: 'Dev Front-end',
    skills: [
      'Angular',
      'TypeScript',
      'React',
      'RxJS',
      'Node.js',
      'Tailwind',
      'Git',
      'Testes unitários',
    ],
  };
}

/** Perfil FICTÍCIO de quem entra pela aba "Entrar". */
export function perfilDeExemplo(agora: Date): PerfilUsuario {
  return {
    curriculo: {
      nomeArquivo: 'meu-curriculo.pdf',
      lidoEm: new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - 6),
    },
    dados: dadosDeExemplo(),
    preferencias: {
      pretensaoClt: null,
      pretensaoPj: null,
      modelos: ['remoto', 'hibrido'],
      cidades: ['Santos', 'São Paulo'],
      maxDiasPresenciais: 2,
      ingles: 'intermediario',
      corte: 65,
    },
  };
}
