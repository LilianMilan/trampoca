import { TestBed } from '@angular/core/testing';
import { Auth } from '../auth/auth';
import { AGORA } from '../tempo/agora';
import { veredito } from './vaga';
import { Vagas } from './vagas';

describe('Vagas', () => {
  const agora = new Date(2027, 0, 4, 9);
  let vagas: Vagas;

  beforeEach(() => {
    const usuario = { nome: 'Lilian', email: 'l@email.com', contaNova: false };
    TestBed.configureTestingModule({
      providers: [
        { provide: AGORA, useValue: () => agora },
        { provide: Auth, useValue: { usuario: () => usuario } },
      ],
    });
    vagas = TestBed.inject(Vagas);
  });

  it('resume as vagas por etapa', () => {
    expect(vagas.resumo()).toEqual({
      analisadas: 10,
      candidatadas: 7,
      emEntrevista: 2,
      encerradas: 2,
      emAndamento: 5,
    });
  });

  it('lista as tarefas da mais urgente para a menos urgente', () => {
    expect(vagas.tarefas().map((t) => t.titulo)).toEqual([
      'Mandar follow-up para a Ana',
      'Entrevista técnica',
      'Follow-up com o RH',
      'Prazo do teste técnico',
      'Retorno do RH',
    ]);
  });

  it('ignora lembretes de vagas encerradas e muito distantes', () => {
    const [base] = vagas.lista();
    const lembrete = (dias: number) => ({
      titulo: `em ${dias} dias`,
      data: new Date(2027, 0, 4 + dias),
      comHora: false,
    });
    vagas.substituir([
      { ...base, id: 1, lembretes: [lembrete(1), lembrete(30)] },
      { ...base, id: 2, etapa: 'encerrada', lembretes: [lembrete(0)] },
    ]);

    expect(vagas.tarefas().map((t) => t.titulo)).toEqual(['em 1 dias']);
  });

  it('adiciona a vaga analisada em Quero aplicar, como a mais recente', () => {
    const analise = { encaixe: 80 } as never;
    const nova = vagas.adicionar({ empresa: 'Caju', cargo: 'Dev', analise });

    expect(nova).toEqual(expect.objectContaining({ id: 11, etapa: 'quero-aplicar', encaixe: 80 }));
    expect(vagas.ultimasAnalisadas()[0].empresa).toBe('Caju');
  });

  describe('mover', () => {
    const ids = (etapa: string) =>
      vagas
        .lista()
        .filter((v) => v.etapa === etapa)
        .map((v) => v.id);

    it('leva a vaga para o fim de outra etapa', () => {
      vagas.mover(1, 'entrevista');

      expect(ids('quero-aplicar')).toEqual([2, 3]);
      expect(ids('entrevista')).toEqual([7, 8, 1]);
    });

    it('coloca antes de um cartão escolhido', () => {
      vagas.mover(1, 'entrevista', 8);

      expect(ids('entrevista')).toEqual([7, 1, 8]);
    });

    it('reordena dentro da mesma etapa', () => {
      vagas.mover(3, 'quero-aplicar', 1);

      expect(ids('quero-aplicar')).toEqual([3, 1, 2]);
    });

    it('funciona para etapa vazia', () => {
      vagas.mover(4, 'proposta');

      expect(ids('proposta')).toEqual([4]);
    });

    it('registra a mudança de etapa na linha do tempo', () => {
      vagas.mover(1, 'candidatei');
      vagas.mover(1, 'candidatei', 4);

      expect(vagas.buscar(1)?.linhaDoTempo.map((e) => e.titulo)).toEqual([
        'Vaga analisada',
        'Candidatura enviada',
      ]);
    });
  });

  describe('cartão', () => {
    it('adiciona, edita e remove respostas', () => {
      const nova = vagas.adicionarResposta(4, { pergunta: 'Por quê?', texto: '', limite: null });
      vagas.salvarResposta(4, nova.id, 'Porque sim.');

      expect(nova.id).toBe(3);
      expect(vagas.buscar(4)?.respostas.at(-1)?.texto).toBe('Porque sim.');

      vagas.removerResposta(4, nova.id);
      expect(vagas.buscar(4)?.respostas.map((r) => r.id)).toEqual([1, 2]);
    });

    it('guarda os lembretes em ordem de data', () => {
      const lembrete = (titulo: string, dia: number) => ({
        titulo,
        data: new Date(2027, 0, dia),
        comHora: false,
      });
      vagas.adicionarLembrete(1, lembrete('depois', 20));
      vagas.adicionarLembrete(1, lembrete('antes', 10));

      expect(vagas.buscar(1)?.lembretes.map((l) => l.titulo)).toEqual(['antes', 'depois']);
    });

    it('concluir um lembrete tira da lista e conta na linha do tempo', () => {
      const [lembrete] = vagas.buscar(4)!.lembretes;
      vagas.concluirLembrete(4, lembrete);

      const vaga = vagas.buscar(4)!;
      expect(vaga.lembretes).toEqual([]);
      expect(vaga.linhaDoTempo.at(-1)).toEqual({ titulo: lembrete.titulo, data: agora });
    });

    it('não mexe nas outras vagas', () => {
      const antes = vagas.buscar(5);
      vagas.salvarNotas(4, 'oi');

      expect(vagas.buscar(4)?.notas).toBe('oi');
      expect(vagas.buscar(5)).toBe(antes);
    });
  });

  it('mostra as 3 analisadas mais recentes', () => {
    expect(vagas.ultimasAnalisadas().map((v) => v.empresa)).toEqual([
      'Agro Jatobá',
      'Banco Caju',
      'Mercado Ingá',
    ]);
  });
});

it('começa vazia para conta nova', () => {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: Auth,
        useValue: { usuario: () => ({ nome: 'A', email: 'a@a.com', contaNova: true }) },
      },
    ],
  });

  expect(TestBed.inject(Vagas).lista()).toEqual([]);
});

describe('veredito', () => {
  it('diz que vale a partir do corte', () => {
    expect(veredito(65)).toBe('vale');
    expect(veredito(64)).toBe('baixo');
    expect(veredito(64, 60)).toBe('vale');
  });
});
