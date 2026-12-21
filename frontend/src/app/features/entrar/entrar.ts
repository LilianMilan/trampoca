import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../../core/auth/auth';
import { Botao } from '../../shared/ui/botao';
import { Campo } from '../../shared/ui/campo';
import { Card } from '../../shared/ui/card';
import { Logo } from '../../shared/ui/logo';

type Modo = 'entrar' | 'criar';
type NomeCampo = 'nome' | 'email' | 'senha';

const TAMANHO_MINIMO_SENHA = 8;

@Component({
  selector: 'app-entrar',
  imports: [ReactiveFormsModule, Botao, Campo, Card, Logo],
  templateUrl: './entrar.html',
})
export class Entrar {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly abas: { modo: Modo; texto: string }[] = [
    { modo: 'entrar', texto: 'Entrar' },
    { modo: 'criar', texto: 'Criar conta' },
  ];

  protected readonly modo = signal<Modo>('entrar');
  protected readonly enviando = signal(false);
  protected readonly aviso = signal('');

  // O nome só vale em "Criar conta", por isso começa desabilitado (fora da validação).
  protected readonly form = this.fb.group({
    nome: [{ value: '', disabled: true }, [Validators.required, Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', Validators.required],
  });

  protected trocarModo(modo: Modo): void {
    if (modo === this.modo() || this.enviando()) return;

    const { nome, senha } = this.form.controls;
    if (modo === 'criar') {
      nome.enable();
      senha.addValidators(Validators.minLength(TAMANHO_MINIMO_SENHA));
    } else {
      nome.disable();
      senha.setValidators(Validators.required);
    }
    senha.updateValueAndValidity();

    this.form.markAsUntouched();
    this.aviso.set('');
    this.modo.set(modo);
  }

  /** Setas do teclado trocam de aba, como o padrão de acessibilidade pede. */
  protected alternarAba(): void {
    this.trocarModo(this.modo() === 'entrar' ? 'criar' : 'entrar');
    document.getElementById(`aba-${this.modo()}`)?.focus();
  }

  protected erroDe(campo: NomeCampo): string | null {
    const controle = this.form.controls[campo];
    if (!controle.touched || !controle.invalid) return null;

    if (campo === 'nome') return 'Conta pra gente seu nome.';
    if (campo === 'email') {
      return controle.hasError('required')
        ? 'Digite seu e-mail.'
        : 'Esse e-mail parece incompleto. Exemplo: voce@email.com';
    }
    return controle.hasError('required')
      ? 'Digite sua senha.'
      : `A senha precisa de pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`;
  }

  protected enviar(): void {
    if (this.enviando()) return;
    this.aviso.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focarPrimeiroErro();
      return;
    }

    const dados = this.form.getRawValue();
    const pedido = this.modo() === 'criar' ? this.auth.criarConta(dados) : this.auth.entrar(dados);

    this.enviando.set(true);
    pedido
      .pipe(
        finalize(() => this.enviando.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => this.router.navigateByUrl('/inicio'),
        error: () => this.aviso.set('Não deu certo agora. Tenta de novo em instantes.'),
      });
  }

  protected esqueciSenha(): void {
    this.aviso.set('A recuperação de senha ainda está em construção.');
  }

  private focarPrimeiroErro(): void {
    const campos: NomeCampo[] = ['nome', 'email', 'senha'];
    const primeiro = campos.find((campo) => this.form.controls[campo].invalid);
    if (primeiro) document.getElementById(primeiro)?.focus();
  }
}
