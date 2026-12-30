import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../../core/auth/auth';
import { Curriculo } from '../../core/perfil/perfil';
import { Perfis } from '../../core/perfil/perfis';
import { Botao } from '../../shared/ui/botao';
import { Card } from '../../shared/ui/card';
import { Logo } from '../../shared/ui/logo';
import { BlocoCurriculo } from '../perfil/bloco-curriculo';
import { criarFormPerfil, focarPrimeiroErro, paraPerfil } from '../perfil/form-perfil';
import { SecaoDados } from '../perfil/secao-dados';
import { SecaoPreferencias } from '../perfil/secao-preferencias';

/** Onboarding: passo 1 (CV e dados), passo 2 (preferências). */
@Component({
  selector: 'app-boas-vindas',
  imports: [Botao, Card, Logo, BlocoCurriculo, SecaoDados, SecaoPreferencias],
  templateUrl: './boas-vindas.html',
})
export class BoasVindas {
  private readonly perfis = inject(Perfis);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly titulo = viewChild<ElementRef<HTMLElement>>('titulo');

  protected readonly nome = inject(Auth).usuario()?.nome ?? '';
  protected readonly form = criarFormPerfil(inject(NonNullableFormBuilder));

  protected readonly passo = signal<1 | 2>(1);
  protected readonly curriculo = signal<Curriculo | null>(null);
  /** Os dados aparecem depois de ler o CV ou se a pessoa escolher preencher na mão. */
  protected readonly mostrarDados = signal(false);
  protected readonly lendo = signal(false);
  protected readonly salvando = signal(false);
  protected readonly tentativas = signal(0);
  protected readonly aviso = signal('');

  protected lerCurriculo(arquivo: File): void {
    this.lendo.set(true);
    this.perfis
      .lerCurriculo(arquivo)
      .pipe(
        finalize(() => this.lendo.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ curriculo, dados }) => {
        this.curriculo.set(curriculo);
        this.form.controls.dados.setValue(dados);
        this.mostrarDados.set(true);
      });
  }

  protected preencherNaMao(): void {
    this.mostrarDados.set(true);
    afterNextRender(
      () => this.elemento.nativeElement.querySelector<HTMLElement>('#anos')?.focus(),
      {
        injector: this.injector,
      },
    );
  }

  protected continuar(): void {
    if (!this.validar(this.form.controls.dados)) return;
    this.irPara(2);
  }

  protected voltar(): void {
    this.irPara(1);
  }

  protected concluir(): void {
    if (this.salvando() || !this.validar(this.form.controls.preferencias)) return;

    this.salvando.set(true);
    this.aviso.set('');
    this.perfis
      .salvar(paraPerfil(this.form, this.curriculo()))
      .pipe(
        finalize(() => this.salvando.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => this.router.navigateByUrl('/inicio'),
        error: () => this.aviso.set('Não deu para salvar agora. Tenta de novo em instantes.'),
      });
  }

  private validar(grupo: { invalid: boolean; markAllAsTouched(): void }): boolean {
    if (!grupo.invalid) return true;
    grupo.markAllAsTouched();
    this.tentativas.update((n) => n + 1);
    afterNextRender(() => focarPrimeiroErro(this.elemento.nativeElement), {
      injector: this.injector,
    });
    return false;
  }

  /** Ao trocar de passo, o foco vai para o novo título (o leitor de tela anuncia o passo). */
  private irPara(passo: 1 | 2): void {
    this.tentativas.set(0);
    this.passo.set(passo);
    afterNextRender(() => this.titulo()?.nativeElement.focus(), { injector: this.injector });
  }
}
