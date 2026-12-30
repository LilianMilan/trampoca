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
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Analise } from '../../core/encaixe/analise';
import { Analises, VagaSemTecnologias } from '../../core/encaixe/analises';
import { VAGA_DE_EXEMPLO } from '../../core/encaixe/vaga-exemplo';
import { Perfis } from '../../core/perfil/perfis';
import { Vagas } from '../../core/vagas/vagas';
import { Botao } from '../../shared/ui/botao';
import { Campo } from '../../shared/ui/campo';
import { Card } from '../../shared/ui/card';
import { ResultadoEncaixe } from './resultado-encaixe';

type Modo = 'texto' | 'link';

const TAMANHO_MINIMO = 80;

@Component({
  selector: 'app-analisar',
  imports: [ReactiveFormsModule, Botao, Campo, Card, ResultadoEncaixe],
  templateUrl: './analisar.html',
  styleUrl: './analisar.css',
})
export class Analisar {
  private readonly analises = inject(Analises);
  private readonly vagas = inject(Vagas);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly titulo = viewChild<ElementRef<HTMLElement>>('titulo');

  protected readonly corte = inject(Perfis).corte;
  protected readonly modo = signal<Modo>('texto');
  protected readonly analisando = signal(false);
  protected readonly analise = signal<Analise | null>(null);
  protected readonly aviso = signal('');
  protected readonly tentou = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    texto: ['', [Validators.required, Validators.minLength(TAMANHO_MINIMO)]],
    link: ['', [Validators.required, Validators.pattern(/^https?:\/\/\S+\.\S+/)]],
  });

  protected trocarModo(modo: Modo): void {
    this.modo.set(modo);
    this.aviso.set('');
    this.tentou.set(false);
  }

  protected alternarAba(): void {
    this.trocarModo(this.modo() === 'texto' ? 'link' : 'texto');
    document.getElementById(`aba-${this.modo()}`)?.focus();
  }

  protected usarExemplo(): void {
    this.form.controls.texto.setValue(VAGA_DE_EXEMPLO);
    this.aviso.set('');
  }

  protected erro(): string | null {
    const campo = this.form.controls[this.modo()];
    if (!campo.invalid || (!campo.touched && !this.tentou())) return null;
    if (this.modo() === 'link') {
      return campo.hasError('required')
        ? 'Cola o link da vaga.'
        : 'Esse link parece incompleto. Começa com https://';
    }
    return campo.hasError('required')
      ? 'Cola o texto da vaga.'
      : 'Esse texto está curto. Cola a descrição inteira da vaga.';
  }

  protected analisar(): void {
    if (this.analisando()) return;
    this.aviso.set('');
    const campo = this.form.controls[this.modo()];

    if (campo.invalid) {
      this.tentou.set(true);
      campo.markAsTouched();
      document.getElementById(this.modo())?.focus();
      return;
    }
    if (this.modo() === 'link') {
      this.aviso.set(
        'Ler direto do link ainda não funciona. Abre a vaga, copia o texto e cola na aba Texto.',
      );
      return;
    }

    this.analisando.set(true);
    this.analises
      .analisar(campo.value)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (analise) => {
          this.analisando.set(false);
          this.analise.set(analise);
          this.focarTitulo();
        },
        error: (e) => {
          this.analisando.set(false);
          this.aviso.set(
            e instanceof VagaSemTecnologias
              ? 'Não achamos nenhuma tecnologia nesse texto. Confere se colou a vaga inteira.'
              : 'Não deu para analisar agora. Tenta de novo em instantes.',
          );
        },
      });
  }

  protected salvarNoQuadro(dados: { empresa: string; cargo: string }): void {
    const analise = this.analise();
    if (!analise) return;
    this.vagas.adicionar({ ...dados, analise });
    this.router.navigateByUrl('/quadro');
  }

  protected recomecar(): void {
    this.analise.set(null);
    this.form.reset();
    this.tentou.set(false);
    this.focarTitulo();
  }

  private focarTitulo(): void {
    afterNextRender(() => this.titulo()?.nativeElement.focus(), { injector: this.injector });
  }
}
