import {
  MODELOS_TRABALHO,
  ModeloTrabalho,
  NIVEIS_INGLES,
  NivelIngles,
  PerfilUsuario,
  SENIORIDADES,
  Senioridade,
} from '../perfil/perfil';
import { veredito } from '../vagas/vaga';
import { Analise, DetalhesVaga, ItemEncaixe } from './analise';
import { CATALOGO, Tecnologia } from './catalogo';
import { contemTermo, faixaSalarial, juntar, normalizar, reais } from './texto';

/**
 * Análise de encaixe feita por regras, sem IA: só olha o que está escrito na vaga e no perfil.
 * Não inventa nada: tecnologia fora do catálogo não vira "falta".
 * Devolve null quando não acha nenhuma tecnologia (provavelmente não é o texto de uma vaga).
 */
export function analisarVaga(texto: string, perfil: PerfilUsuario): Analise | null {
  const linhas = texto.split(/\r?\n/).map((l) => l.trim());
  const itens = compararTecnologias(linhas, perfil.dados.skills);
  if (itens.length === 0) return null;

  const detalhes = lerDetalhes(linhas);
  return {
    cargoSugerido: sugerirCargo(linhas),
    empresaSugerida: sugerirEmpresa(linhas),
    encaixe: calcularEncaixe(itens),
    itens,
    alertas: gerarAlertas(detalhes, perfil),
    detalhes,
    texto,
  };
}

/** Frase curta que explica o resultado. */
export function resumirEncaixe(analise: Analise, corte: number): string {
  const nomes = (status: string, diferencial = false) =>
    analise.itens
      .filter((i) => i.status === status && i.diferencial === diferencial)
      .map((i) => i.tecnologia);
  const bate = nomes('bate');
  const falta = nomes('falta');

  if (veredito(analise.encaixe, corte) === 'vale') {
    const inicio = bate.length
      ? `Bate no principal: ${juntar(bate.slice(0, 3))}.`
      : 'Bate no essencial.';
    const fim = falta.length
      ? ` Falta ${juntar(falta)}, que dá para comentar na entrevista.`
      : ' Não falta nada do que a vaga exige.';
    return inicio + fim;
  }
  const inicio = falta.length
    ? `Falta ${juntar(falta.slice(0, 3))}, que a vaga exige.`
    : 'Muita coisa é só parcial.';
  return bate.length ? `${inicio} Bate: ${juntar(bate.slice(0, 3))}.` : inicio;
}

// ---------- Tecnologias ----------

type Secao = 'requisito' | 'diferencial';

const TITULO_DIFERENCIAL = /diferencia|desejave|desejado|nice to have|\bplus\b|\bbonus\b/;
const TITULO_REQUISITO =
  /requisito|obrigatori|o que esperamos|qualificac|responsabilidade|atribuic|o que voce|stack|tecnologias|beneficio|sobre a vaga/;

/** Para cada linha, diz se ela está numa seção de requisitos ou de diferenciais. */
function secoesPorLinha(linhas: string[]): Secao[] {
  let atual: Secao = 'requisito';
  return linhas.map((linha) => {
    const l = normalizar(linha);
    const pareceTitulo = l.length < 60;
    if (TITULO_DIFERENCIAL.test(l)) {
      // "Diferenciais: AWS" vale só para a linha, se for frase; se for título, vale para as próximas.
      if (pareceTitulo) atual = 'diferencial';
      return 'diferencial';
    }
    if (pareceTitulo && TITULO_REQUISITO.test(l)) atual = 'requisito';
    return atual;
  });
}

function acharNoCatalogo(skill: string): Tecnologia | undefined {
  const s = normalizar(skill.trim());
  return CATALOGO.find((t) => normalizar(t.nome) === s || t.apelidos.includes(s));
}

function compararTecnologias(linhas: string[], skills: string[]): ItemEncaixe[] {
  const secoes = secoesPorLinha(linhas);
  const normalizadas = linhas.map(normalizar);

  // Skills do perfil: as do catálogo viram tecnologias conhecidas; as outras são procuradas como texto.
  const doPerfil = new Map<string, Tecnologia>();
  const proprias: Tecnologia[] = [];
  for (const skill of skills) {
    const tec = acharNoCatalogo(skill);
    if (tec) doPerfil.set(tec.nome, tec);
    else proprias.push({ nome: skill, apelidos: [normalizar(skill)], familia: '' });
  }

  const onde = (tec: Tecnologia): Secao | null => {
    let achou: Secao | null = null;
    normalizadas.forEach((linha, i) => {
      if (tec.apelidos.some((a) => contemTermo(linha, a))) {
        if (secoes[i] === 'requisito') achou = 'requisito';
        else achou ??= 'diferencial';
      }
    });
    return achou;
  };

  const itens: ItemEncaixe[] = [];
  for (const tec of [...CATALOGO, ...proprias]) {
    const secao = onde(tec);
    if (!secao) continue;
    const diferencial = secao === 'diferencial';
    const marca = diferencial ? ' · diferencial' : '';

    if (doPerfil.has(tec.nome) || proprias.includes(tec)) {
      itens.push({
        tecnologia: tec.nome,
        status: 'bate',
        motivo: `Está no seu perfil${marca}`,
        diferencial,
      });
      continue;
    }
    const parecida = [...doPerfil.values()].find((p) => p.familia === tec.familia);
    if (parecida) {
      itens.push({
        tecnologia: tec.nome,
        status: 'parcial',
        motivo: `Você tem ${parecida.nome}, que é parecido${marca}`,
        diferencial,
      });
    } else {
      const motivo = diferencial ? 'Diferencial. Não está no seu perfil' : 'Não está no seu perfil';
      itens.push({ tecnologia: tec.nome, status: 'falta', motivo, diferencial });
    }
  }
  // Requisitos antes de diferenciais.
  return itens.sort((a, b) => Number(a.diferencial) - Number(b.diferencial));
}

function calcularEncaixe(itens: ItemEncaixe[]): number {
  const valor = { bate: 1, parcial: 0.5, falta: 0 };
  let pontos = 0;
  let total = 0;
  for (const item of itens) {
    const peso = item.diferencial ? 0.5 : 1;
    pontos += peso * valor[item.status];
    total += peso;
  }
  return Math.round((pontos / total) * 100);
}

// ---------- Detalhes da vaga ----------

const CIDADES = [
  'São Paulo',
  'Rio de Janeiro',
  'Belo Horizonte',
  'Curitiba',
  'Porto Alegre',
  'Florianópolis',
  'Campinas',
  'Jundiaí',
  'Barueri',
  'Osasco',
  'Santo André',
  'São Bernardo do Campo',
  'São José dos Campos',
  'Ribeirão Preto',
  'Santos',
  'Recife',
  'Salvador',
  'Fortaleza',
  'Brasília',
  'Goiânia',
  'Manaus',
  'Belém',
  'Vitória',
  'Joinville',
  'Blumenau',
  'Uberlândia',
  'Londrina',
  'Maringá',
  'Natal',
  'João Pessoa',
  'Maceió',
  'Aracaju',
  'Teresina',
  'São Luís',
  'Cuiabá',
  'Campo Grande',
  'Niterói',
];

const NIVEL_INGLES: Record<string, NivelIngles> = {
  basico: 'basico',
  tecnico: 'basico',
  intermediario: 'intermediario',
  conversacao: 'intermediario',
  intermediate: 'intermediario',
  avancado: 'avancado',
  advanced: 'avancado',
  fluente: 'fluente',
  fluencia: 'fluente',
  fluent: 'fluente',
};

function lerDetalhes(linhas: string[]): DetalhesVaga {
  const texto = normalizar(linhas.join('\n'));
  return {
    modelo: lerModelo(texto),
    diasPresenciais: numero(
      texto,
      /(\d)\s*(?:x|vezes|dias?)\s*(?:presenciais\s*)?(?:por|na|a|ao|da)\s*semana/,
    ),
    cidade: CIDADES.find((c) => contemTermo(texto, normalizar(c))) ?? null,
    regime: lerRegime(texto),
    salario: lerSalario(linhas),
    ingles: lerIngles(texto),
    senioridade: lerSenioridade(linhas),
    anosMinimos: numero(
      texto,
      /(\d+)\s*\+?\s*anos?\s*(?:ou mais\s*)?(?:de\s*)?(?:experiencia|atuacao)/,
    ),
  };
}

function numero(texto: string, regra: RegExp): number | null {
  const achado = texto.match(regra);
  return achado ? Number(achado[1]) : null;
}

function lerModelo(texto: string): ModeloTrabalho | null {
  if (/hibrid|hybrid/.test(texto)) return 'hibrido';
  const presencial = /presencial|on-site|onsite/.test(texto);
  const remoto = /remot|home office|remote/.test(texto);
  if (presencial) return 'presencial';
  if (remoto) return 'remoto';
  return null;
}

function lerRegime(texto: string): DetalhesVaga['regime'] {
  const clt = contemTermo(texto, 'clt');
  const pj = contemTermo(texto, 'pj') || texto.includes('pessoa juridica');
  if (clt && pj) return 'CLT ou PJ';
  return clt ? 'CLT' : pj ? 'PJ' : null;
}

/** Só olha linhas que falam de salário, para não confundir com o valor do vale-refeição. */
function lerSalario(linhas: string[]): DetalhesVaga['salario'] {
  const linha = linhas
    .map(normalizar)
    .find((l) => /salari|remuneracao|salary|faixa/.test(l) && l.includes('r$'));
  if (!linha) return null;

  const regra =
    /r\$\s*([\d.]+(?:,\d+)?)\s*(mil|k)?(?:\s*(?:a|ate|-|–|e)\s*(?:r\$\s*)?([\d.]+(?:,\d+)?)\s*(mil|k)?)?/;
  const achado = linha.match(regra);
  if (!achado) return null;

  const [, a, unidadeA, b, unidadeB] = achado;
  const ler = (v: string) => Number(v.replace(/\./g, '').replace(',', '.'));
  const escala = (v: number, unidade?: string) =>
    v < 1000 && (unidade || unidadeB) ? v * 1000 : v;
  const min = escala(ler(a), unidadeA);
  const max = b ? escala(ler(b), unidadeB) : min;
  return min >= 1000 ? { min, max: Math.max(min, max) } : null;
}

function lerIngles(texto: string): NivelIngles | null {
  const achado =
    texto.match(/ingles\s*(?:\(|:|-|em nivel|nivel|a partir de)?\s*([a-z]+)/) ??
    texto.match(/\b(advanced|fluent|intermediate)\s+english/) ??
    texto.match(/english\s*(?:\(|:|-)?\s*(advanced|fluent|intermediate)/);
  return achado ? (NIVEL_INGLES[achado[1]] ?? null) : null;
}

function lerSenioridade(linhas: string[]): Senioridade | null {
  // O título costuma estar no começo; "pl" e "jr" só valem ali.
  const inicio = normalizar(linhas.filter(Boolean).slice(0, 3).join(' '));
  const texto = normalizar(linhas.join(' '));
  const em = (t: string, curto: boolean) => {
    if (/\b(senior|sr)\b/.test(t) || (!curto && /\bsenior\b/.test(t))) return 'senior';
    if (/\bpleno\b/.test(t) || (curto && /\b(pl|mid)\b/.test(t))) return 'pleno';
    if (/\bjunior\b/.test(t) || (curto && /\bjr\b/.test(t))) return 'junior';
    return null;
  };
  return em(inicio, true) ?? em(texto, false);
}

// ---------- Alertas ----------

const texto = <T>(lista: { valor: T; texto: string }[], valor: T) =>
  lista.find((o) => o.valor === valor)?.texto ?? String(valor);

function gerarAlertas(d: DetalhesVaga, perfil: PerfilUsuario): string[] {
  const p = perfil.preferencias;
  const alertas: string[] = [];

  if (d.modelo && !p.modelos.includes(d.modelo)) {
    const marcou = juntar(p.modelos.map((m) => texto(MODELOS_TRABALHO, m).toLowerCase()));
    alertas.push(`Vaga ${texto(MODELOS_TRABALHO, d.modelo).toLowerCase()}. Você marcou ${marcou}.`);
  }
  if (
    d.modelo === 'hibrido' &&
    d.diasPresenciais &&
    p.maxDiasPresenciais &&
    d.diasPresenciais > p.maxDiasPresenciais
  ) {
    alertas.push(
      `Híbrido ${d.diasPresenciais} dias por semana. Seu máximo é ${p.maxDiasPresenciais}.`,
    );
  }
  const vaiAoEscritorio = d.modelo === 'hibrido' || d.modelo === 'presencial';
  const cidadesAceitas = p.cidades.map(normalizar);
  if (vaiAoEscritorio && d.cidade && !cidadesAceitas.includes(normalizar(d.cidade))) {
    alertas.push(`Escritório em ${d.cidade}, fora das suas cidades.`);
  }
  if (d.salario) {
    const pretensao =
      d.regime === 'CLT' ? p.pretensaoClt : d.regime === 'PJ' ? p.pretensaoPj : null;
    if (pretensao && d.salario.max < pretensao) {
      alertas.push(
        `Paga ${faixaSalarial(d.salario.min, d.salario.max)}. Sua pretensão ${d.regime} é ${reais(pretensao)}.`,
      );
    }
  }
  const ordemIngles = NIVEIS_INGLES.map((n) => n.valor);
  if (d.ingles && p.ingles && ordemIngles.indexOf(d.ingles) > ordemIngles.indexOf(p.ingles)) {
    alertas.push(
      `Pede inglês ${texto(NIVEIS_INGLES, d.ingles).toLowerCase()}. Você marcou ${texto(NIVEIS_INGLES, p.ingles).toLowerCase()}.`,
    );
  }
  const minha = perfil.dados.senioridade;
  if (d.senioridade && minha && d.senioridade !== minha) {
    alertas.push(
      `Vaga ${texto(SENIORIDADES, d.senioridade).toLowerCase()}. Seu perfil está como ${texto(SENIORIDADES, minha).toLowerCase()}.`,
    );
  }
  const anos = perfil.dados.anos;
  if (d.anosMinimos && anos !== null && d.anosMinimos > anos) {
    alertas.push(`Pede ${d.anosMinimos} anos de experiência. Você tem ${anos}.`);
  }
  return alertas;
}

// ---------- Palpites de cargo e empresa ----------

function sugerirCargo(linhas: string[]): string {
  const primeira = linhas.find(Boolean) ?? '';
  return primeira.length <= 80 && !primeira.endsWith('.') ? primeira : '';
}

function sugerirEmpresa(linhas: string[]): string {
  const segunda = linhas.filter(Boolean)[1] ?? '';
  const pareceNome =
    segunda.length <= 40 &&
    !/[.:!?]$/.test(segunda) &&
    !TITULO_REQUISITO.test(normalizar(segunda)) &&
    !TITULO_DIFERENCIAL.test(normalizar(segunda));
  return pareceNome ? segunda : '';
}

/** Etiquetas curtas com o que a vaga oferece: "Híbrido", "3x por semana", "São Paulo", "CLT"... */
export function etiquetasDaVaga(d: DetalhesVaga): string[] {
  const modelo = MODELOS_TRABALHO.find((m) => m.valor === d.modelo)?.texto;
  const dias =
    d.modelo === 'hibrido' && d.diasPresenciais ? `${d.diasPresenciais}x por semana` : null;
  const salario = d.salario ? faixaSalarial(d.salario.min, d.salario.max) : null;
  return [modelo, dias, d.cidade, d.regime, salario].filter((e): e is string => !!e);
}
