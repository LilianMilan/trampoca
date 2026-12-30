import { Component, computed, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Analise, StatusItem } from '../../core/encaixe/analise';
import { resumirEncaixe } from '../../core/encaixe/analisar-vaga';
import { faixaSalarial } from '../../core/encaixe/texto';
import { MODELOS_TRABALHO } from '../../core/perfil/perfil';
import { veredito } from '../../core/vagas/vaga';
import { Botao } from '../../shared/ui/botao';
import { Campo } from '../../shared/ui/campo';
import { Card } from '../../shared/ui/card';

const COLUNAS: { status: StatusItem; titulo: string; marca: string; vazio: string }[] = [
  { status: 'bate', titulo: 'Bate', marca: '✓', vazio: 'Nada bate ainda.' },
  { status: 'parcial', titulo: 'Parcial', marca: '~', vazio: 'Nada parcial.' },
  { status: 'falta', titulo: 'Falta', marca: '✕', vazio: 'Não falta nada.' },
];

@Component({
  selector: 'app-resultado-encaixe',
  imports: [ReactiveFormsModule, Botao, Campo, Card],
  templateUrl: './resultado-encaixe.html',
})
export class ResultadoEncaixe {
  readonly analise = input.required<Analise>();
  readonly corte = input.required<number>();
  readonly salvando = input(false);

  readonly salvar = output<{ empresa: string; cargo: string }>();
  readonly descartar = output<void>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    cargo: ['', [Validators.required, Validators.pattern(/\S/)]],
    empresa: ['', [Validators.required, Validators.pattern(/\S/)]],
  });
  protected tentou = false;

  protected readonly vale = computed(
    () => veredito(this.analise().encaixe, this.corte()) === 'vale',
  );
  protected readonly resumo = computed(() => resumirEncaixe(this.analise(), this.corte()));

  protected readonly etiquetas = computed(() => {
    const d = this.analise().detalhes;
    const modelo = MODELOS_TRABALHO.find((m) => m.valor === d.modelo)?.texto;
    const dias =
      d.modelo === 'hibrido' && d.diasPresenciais ? `${d.diasPresenciais}x por semana` : null;
    const salario = d.salario ? faixaSalarial(d.salario.min, d.salario.max) : null;
    return [modelo, dias, d.cidade, d.regime, salario].filter((e): e is string => !!e);
  });

  protected readonly colunas = computed(() =>
    COLUNAS.map((c) => ({
      ...c,
      itens: this.analise().itens.filter((i) => i.status === c.status),
    })),
  );

  ngOnInit(): void {
    const { cargoSugerido, empresaSugerida } = this.analise();
    this.form.setValue({ cargo: cargoSugerido, empresa: empresaSugerida });
  }

  protected erro(campo: 'cargo' | 'empresa'): string | null {
    const c = this.form.controls[campo];
    if (!c.invalid || (!c.touched && !this.tentou)) return null;
    return campo === 'cargo' ? 'Diz o nome da vaga.' : 'Diz o nome da empresa.';
  }

  protected aoSalvar(): void {
    if (this.form.invalid) {
      this.tentou = true;
      this.form.markAllAsTouched();
      document.getElementById(this.form.controls.cargo.invalid ? 'cargo' : 'empresa')?.focus();
      return;
    }
    const { cargo, empresa } = this.form.getRawValue();
    this.salvar.emit({ cargo: cargo.trim(), empresa: empresa.trim() });
  }
}
