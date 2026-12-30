import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { normalizar } from '../../core/encaixe/texto';
import { Perfis } from '../../core/perfil/perfis';
import { AGORA, quando } from '../../core/tempo/agora';
import { Vaga } from '../../core/vagas/vaga';
import { Vagas } from '../../core/vagas/vagas';
import { EstadoSalvar, salvarAoDigitar } from '../../shared/forms/salvar-ao-digitar';
import { Card } from '../../shared/ui/card';
import { EmBreve } from '../../shared/ui/em-breve';
import { montarColinha, pitchSugerido, segundosFalando } from './colinha';
import { Cronometro } from './cronometro';

@Component({
  selector: 'app-aba-entrevista',
  imports: [ReactiveFormsModule, Card, Cronometro, EmBreve],
  host: { class: 'flex flex-col gap-5' },
  templateUrl: './aba-entrevista.html',
})
export class AbaEntrevista {
  private readonly vagas = inject(Vagas);
  private readonly perfis = inject(Perfis);
  private readonly agora = inject(AGORA);
  private readonly destroyRef = inject(DestroyRef);

  readonly vaga = input.required<Vaga>();

  protected readonly colinha = computed(() => montarColinha(this.vaga()));
  protected readonly temAnalise = computed(() => !!this.vaga().analise);

  /** O próximo lembrete que fala de entrevista: "Entrevista técnica · amanhã, 14h". */
  protected readonly proximaEntrevista = computed(() => {
    const l = this.vaga().lembretes.find((l) => normalizar(l.titulo).includes('entrevista'));
    return l ? `${l.titulo} · ${quando(l.data, this.agora(), l.comHora)}` : null;
  });

  protected readonly pitch = new FormControl('', { nonNullable: true });
  protected readonly duracao = signal(0);
  protected estadoPitch!: () => EstadoSalvar;

  ngOnInit(): void {
    this.pitch.setValue(this.vaga().pitch ?? this.sugestao());
    this.duracao.set(segundosFalando(this.pitch.value));
    this.pitch.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.duracao.set(segundosFalando(v)));
    this.estadoPitch = salvarAoDigitar(
      this.pitch,
      (v) => this.vagas.salvarPitch(this.vaga().id, v),
      this.destroyRef,
    );
  }

  protected usarSugestao(): void {
    const sugestao = this.sugestao();
    if (this.pitch.value === sugestao) return;
    if (!confirm('Trocar o seu texto pela sugestão?')) return;
    this.pitch.setValue(sugestao);
  }

  private sugestao(): string {
    return pitchSugerido(this.perfis.atual(), this.vaga());
  }
}
