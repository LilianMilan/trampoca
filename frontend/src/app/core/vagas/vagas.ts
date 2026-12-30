import { computed, inject, Injectable, linkedSignal } from '@angular/core';
import { Auth } from '../auth/auth';
import { Analise } from '../encaixe/analise';
import { AGORA, diasAte } from '../tempo/agora';
import { Etapa, EVENTO_DA_ETAPA, Lembrete, Recrutador, Resposta, Vaga } from './vaga';
import { vagasDeExemplo } from './vagas-exemplo';

export interface Tarefa extends Lembrete {
  vaga: Vaga;
}

/** Quantos dias à frente aparecem em "Pra fazer". */
const JANELA_DE_DIAS = 7;

/**
 * Fonte única das vagas. Hoje usa dados de exemplo (conta nova começa vazia);
 * depois vai buscar na API.
 */
@Injectable({ providedIn: 'root' })
export class Vagas {
  private readonly agora = inject(AGORA);
  private readonly auth = inject(Auth);
  private readonly _lista = linkedSignal<Vaga[]>(() => {
    const usuario = this.auth.usuario();
    return !usuario || usuario.contaNova ? [] : vagasDeExemplo(this.agora());
  });

  readonly lista = this._lista.asReadonly();

  readonly resumo = computed(() => {
    const vagas = this._lista();
    const contar = (filtro: (v: Vaga) => boolean) => vagas.filter(filtro).length;
    return {
      analisadas: vagas.length,
      candidatadas: contar((v) => v.etapa !== 'quero-aplicar'),
      emEntrevista: contar((v) => v.etapa === 'entrevista'),
      encerradas: contar((v) => v.etapa === 'encerrada'),
      emAndamento: contar((v) => v.etapa !== 'quero-aplicar' && v.etapa !== 'encerrada'),
    };
  });

  /** Lembretes atrasados ou dos próximos dias, do mais urgente para o menos. */
  readonly tarefas = computed<Tarefa[]>(() => {
    const agora = this.agora();
    return this._lista()
      .filter((v) => v.etapa !== 'encerrada')
      .flatMap((vaga) => vaga.lembretes.map((l) => ({ ...l, vaga })))
      .filter((t) => diasAte(t.data, agora) <= JANELA_DE_DIAS)
      .sort((a, b) => a.data.getTime() - b.data.getTime());
  });

  readonly ultimasAnalisadas = computed(() =>
    [...this._lista()]
      .sort((a, b) => b.analisadaEm.getTime() - a.analisadaEm.getTime())
      .slice(0, 3),
  );

  /** Cria o cartão em "Quero aplicar". Vai virar um POST na API. */
  adicionar(dados: { empresa: string; cargo: string; analise: Analise }): Vaga {
    const lista = this._lista();
    const vaga: Vaga = {
      id: Math.max(0, ...lista.map((v) => v.id)) + 1,
      empresa: dados.empresa,
      cargo: dados.cargo,
      etapa: 'quero-aplicar',
      encaixe: dados.analise.encaixe,
      analisadaEm: this.agora(),
      lembretes: [],
      analise: dados.analise,
      respostas: [],
      recrutadores: [],
      linhaDoTempo: [{ titulo: 'Vaga analisada', data: this.agora() }],
      notas: '',
      pitch: null,
    };
    this._lista.set([...lista, vaga]);
    return vaga;
  }

  /**
   * Muda a vaga de etapa e de posição. `antesDe` é o id do cartão que vai ficar logo depois;
   * sem ele, a vaga vai para o fim da etapa. Vai virar um PATCH na API.
   */
  mover(id: number, etapa: Etapa, antesDe: number | null = null): void {
    const lista = [...this._lista()];
    const origem = lista.findIndex((v) => v.id === id);
    if (origem === -1) return;
    const [vaga] = lista.splice(origem, 1);

    let destino = antesDe === null ? -1 : lista.findIndex((v) => v.id === antesDe);
    if (destino === -1) {
      const ultimaDaEtapa = lista.map((v) => v.etapa).lastIndexOf(etapa);
      destino = ultimaDaEtapa === -1 ? lista.length : ultimaDaEtapa + 1;
    }
    const linhaDoTempo =
      vaga.etapa === etapa
        ? vaga.linhaDoTempo
        : [...vaga.linhaDoTempo, { titulo: EVENTO_DA_ETAPA[etapa], data: this.agora() }];
    lista.splice(destino, 0, { ...vaga, etapa, linhaDoTempo });
    this._lista.set(lista);
  }

  buscar(id: number): Vaga | undefined {
    return this._lista().find((v) => v.id === id);
  }

  // Daqui para baixo, cada método vai virar uma chamada na API do cartão.

  salvarNotas(id: number, notas: string): void {
    this.alterar(id, (v) => ({ ...v, notas }));
  }

  salvarPitch(id: number, pitch: string): void {
    this.alterar(id, (v) => ({ ...v, pitch }));
  }

  adicionarResposta(id: number, dados: Omit<Resposta, 'id'>): Resposta {
    const resposta: Resposta = { ...dados, id: this.proximoId(this.buscar(id)?.respostas) };
    this.alterar(id, (v) => ({ ...v, respostas: [...v.respostas, resposta] }));
    return resposta;
  }

  salvarResposta(id: number, respostaId: number, texto: string): void {
    this.alterar(id, (v) => ({
      ...v,
      respostas: v.respostas.map((r) => (r.id === respostaId ? { ...r, texto } : r)),
    }));
  }

  removerResposta(id: number, respostaId: number): void {
    this.alterar(id, (v) => ({ ...v, respostas: v.respostas.filter((r) => r.id !== respostaId) }));
  }

  adicionarRecrutador(id: number, dados: Omit<Recrutador, 'id'>): void {
    const recrutador = { ...dados, id: this.proximoId(this.buscar(id)?.recrutadores) };
    this.alterar(id, (v) => ({ ...v, recrutadores: [...v.recrutadores, recrutador] }));
  }

  removerRecrutador(id: number, recrutadorId: number): void {
    this.alterar(id, (v) => ({
      ...v,
      recrutadores: v.recrutadores.filter((r) => r.id !== recrutadorId),
    }));
  }

  /** Guarda em ordem de data. Depois o back-end agenda o aviso pelo RabbitMQ. */
  adicionarLembrete(id: number, lembrete: Lembrete): void {
    this.alterar(id, (v) => ({
      ...v,
      lembretes: [...v.lembretes, lembrete].sort((a, b) => a.data.getTime() - b.data.getTime()),
    }));
  }

  /** Concluir tira da lista e registra na linha do tempo. */
  concluirLembrete(id: number, lembrete: Lembrete): void {
    this.alterar(id, (v) => ({
      ...v,
      lembretes: v.lembretes.filter((l) => l !== lembrete),
      linhaDoTempo: [...v.linhaDoTempo, { titulo: lembrete.titulo, data: this.agora() }],
    }));
  }

  private alterar(id: number, mudanca: (vaga: Vaga) => Vaga): void {
    this._lista.update((lista) => lista.map((v) => (v.id === id ? mudanca(v) : v)));
  }

  private proximoId(itens: { id: number }[] = []): number {
    return Math.max(0, ...itens.map((i) => i.id)) + 1;
  }

  /** Só para testes e demonstração, até existir a API. */
  substituir(vagas: Vaga[]): void {
    this._lista.set(vagas);
  }
}
