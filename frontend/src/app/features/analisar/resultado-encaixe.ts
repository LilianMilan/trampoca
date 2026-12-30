import { Component, computed, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Analise } from '../../core/encaixe/analise';
import { etiquetasDaVaga } from '../../core/encaixe/analisar-vaga';
import { Botao } from '../../shared/ui/botao';
import { Campo } from '../../shared/ui/campo';
import { EmBreve } from '../../shared/ui/em-breve';
import { DetalhesEncaixe } from '../../shared/encaixe/detalhes-encaixe';
import { VereditoEncaixe } from '../../shared/encaixe/veredito-encaixe';

@Component({
  selector: 'app-resultado-encaixe',
  imports: [ReactiveFormsModule, Botao, Campo, EmBreve, VereditoEncaixe, DetalhesEncaixe],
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

  protected readonly etiquetas = computed(() => etiquetasDaVaga(this.analise().detalhes));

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
