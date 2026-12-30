import { computed, inject, Injectable, linkedSignal } from '@angular/core';
import { Auth } from '../auth/auth';
import { Analise } from '../encaixe/analise';
import { AGORA, diasAte } from '../tempo/agora';
import { Etapa, Lembrete, Vaga } from './vaga';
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
    lista.splice(destino, 0, { ...vaga, etapa });
    this._lista.set(lista);
  }

  /** Só para testes e demonstração, até existir a API. */
  substituir(vagas: Vaga[]): void {
    this._lista.set(vagas);
  }
}
