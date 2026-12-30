import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../core/auth/auth';
import { Perfis } from '../../core/perfil/perfis';
import { AGORA, diasAte, quando } from '../../core/tempo/agora';
import { veredito } from '../../core/vagas/vaga';
import { Vagas } from '../../core/vagas/vagas';
import { Botao } from '../../shared/ui/botao';
import { Card } from '../../shared/ui/card';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, Botao, Card],
  templateUrl: './inicio.html',
})
export class Inicio {
  private readonly auth = inject(Auth);
  private readonly vagas = inject(Vagas);
  private readonly perfis = inject(Perfis);
  private readonly agora = inject(AGORA);

  protected readonly nome = computed(() => this.auth.usuario()?.nome ?? '');
  protected readonly vazio = computed(() => this.vagas.lista().length === 0);

  protected readonly numeros = computed(() => {
    const r = this.vagas.resumo();
    return [
      { valor: r.analisadas, texto: 'Analisadas' },
      { valor: r.candidatadas, texto: 'Candidatadas' },
      { valor: r.emEntrevista, texto: 'Em entrevista' },
      { valor: r.encerradas, texto: 'Encerradas' },
    ];
  });

  protected readonly tarefas = computed(() => {
    const agora = this.agora();
    return this.vagas.tarefas().map((t) => ({
      ...t,
      quando: quando(t.data, agora, t.comHora),
      urgente: diasAte(t.data, agora) <= 0,
    }));
  });

  protected readonly frase = computed(() => {
    const andamento = this.vagas.resumo().emAndamento;
    const hoje = this.tarefas().filter((t) => t.urgente).length;
    const vagas = andamento === 1 ? '1 vaga em andamento' : `${andamento} vagas em andamento`;
    if (hoje === 0) return `${vagas}. Nada urgente hoje.`;
    return `${vagas}. ${hoje === 1 ? '1 pede' : `${hoje} pedem`} ação hoje.`;
  });

  protected readonly ultimas = computed(() =>
    this.vagas
      .ultimasAnalisadas()
      .map((v) => ({ ...v, vale: veredito(v.encaixe, this.perfis.corte()) === 'vale' })),
  );

  protected readonly emBreve = [
    'Inglês escondido na vaga',
    'Distância até o escritório',
    'Quanto pedir de salário',
  ];
}
