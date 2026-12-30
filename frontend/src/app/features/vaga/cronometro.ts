import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, Subscription } from 'rxjs';
import { Botao } from '../../shared/ui/botao';

/** Contagem regressiva para treinar o pitch. */
@Component({
  selector: 'app-cronometro',
  imports: [Botao],
  host: { class: 'flex flex-col gap-3' },
  template: `
    <p
      role="timer"
      class="titulo rounded-marca border-2 border-preto py-3 text-center text-[56px] leading-none tabular-nums transition-colors lg:text-[64px]"
      [class]="acabando() ? 'bg-rosa' : 'bg-creme'"
      [attr.aria-label]="'Faltam ' + restante() + ' segundos'"
    >
      {{ mostrador() }}
    </p>
    <div class="flex gap-3">
      <button appBotao type="button" class="flex-1" (click)="alternar()">
        {{
          rodando() ? 'Pausar' : restante() < segundos() && restante() > 0 ? 'Continuar' : 'Começar'
        }}
      </button>
      <button
        type="button"
        class="min-h-12 rounded-marca border-2 border-preto bg-white px-5 font-bold hover:bg-creme"
        (click)="zerar()"
      >
        Zerar
      </button>
    </div>
    <p class="sr-only" aria-live="assertive">{{ restante() === 0 ? 'Tempo esgotado!' : '' }}</p>
  `,
})
export class Cronometro {
  private readonly destroyRef = inject(DestroyRef);
  private contagem: Subscription | null = null;

  readonly segundos = input(60);

  protected readonly restante = signal(60);
  protected readonly rodando = signal(false);
  protected readonly acabando = computed(() => this.restante() <= 10);
  protected readonly mostrador = computed(() => {
    const s = this.restante();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });

  ngOnInit(): void {
    this.restante.set(this.segundos());
  }

  protected alternar(): void {
    if (this.rodando()) return this.parar();
    if (this.restante() === 0) this.restante.set(this.segundos());
    this.rodando.set(true);
    this.contagem = interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.restante.update((s) => s - 1);
        if (this.restante() <= 0) this.parar();
      });
  }

  protected zerar(): void {
    this.parar();
    this.restante.set(this.segundos());
  }

  private parar(): void {
    this.contagem?.unsubscribe();
    this.contagem = null;
    this.rodando.set(false);
  }
}
