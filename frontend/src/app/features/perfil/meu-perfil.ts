import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { finalize } from 'rxjs';
import { Curriculo } from '../../core/perfil/perfil';
import { Perfis } from '../../core/perfil/perfis';
import { Botao } from '../../shared/ui/botao';
import { Card } from '../../shared/ui/card';
import { BlocoCurriculo } from './bloco-curriculo';
import { criarFormPerfil, focarPrimeiroErro, paraPerfil } from './form-perfil';
import { SecaoDados } from './secao-dados';
import { SecaoPreferencias } from './secao-preferencias';

@Component({
  selector: 'app-meu-perfil',
  imports: [Botao, Card, BlocoCurriculo, SecaoDados, SecaoPreferencias],
  templateUrl: './meu-perfil.html',
})
export class MeuPerfil {
  private readonly perfis = inject(Perfis);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly form = criarFormPerfil(inject(NonNullableFormBuilder));
  protected readonly curriculo = signal<Curriculo | null>(null);
  protected readonly lendo = signal(false);
  protected readonly salvando = signal(false);
  protected readonly tentativas = signal(0);
  protected readonly aviso = signal('');

  constructor() {
    const atual = this.perfis.atual();
    if (atual) {
      this.form.reset({ dados: atual.dados, preferencias: atual.preferencias });
      this.curriculo.set(atual.curriculo);
    }
  }

  /** Usado pelo guard que avisa antes de sair sem salvar. */
  temAlteracoes(): boolean {
    return this.form.dirty;
  }

  protected trocarCurriculo(arquivo: File): void {
    this.lendo.set(true);
    this.aviso.set('');
    this.perfis
      .lerCurriculo(arquivo)
      .pipe(
        finalize(() => this.lendo.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ curriculo, dados }) => {
        this.curriculo.set(curriculo);
        this.form.controls.dados.setValue(dados);
        this.form.markAsDirty();
        this.aviso.set('Lemos o CV novo. Confere o que mudou e salva.');
      });
  }

  protected salvar(): void {
    if (this.salvando()) return;
    this.aviso.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.tentativas.update((n) => n + 1);
      afterNextRender(() => focarPrimeiroErro(this.elemento.nativeElement), {
        injector: this.injector,
      });
      return;
    }

    this.salvando.set(true);
    this.perfis
      .salvar(paraPerfil(this.form, this.curriculo()))
      .pipe(
        finalize(() => this.salvando.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.form.markAsPristine();
        this.aviso.set('Perfil salvo. Os próximos encaixes já usam essas informações.');
      });
  }
}
