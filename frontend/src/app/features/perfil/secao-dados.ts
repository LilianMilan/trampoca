import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { SENIORIDADES } from '../../core/perfil/perfil';
import { CampoEtiquetas } from '../../shared/ui/campo-etiquetas';
import { Campo } from '../../shared/ui/campo';
import { SeletorOpcoes } from '../../shared/ui/seletor-opcoes';
import { FormDados } from './form-perfil';

/** "O que a IA entendeu": senioridade, anos, cargo e skills. */
@Component({
  selector: 'app-secao-dados',
  imports: [ReactiveFormsModule, Campo, CampoEtiquetas, SeletorOpcoes],
  template: `
    <div class="flex flex-col gap-4" [formGroup]="form()">
      <app-campo
        rotulo="Senioridade"
        para="senioridade"
        [grupo]="true"
        [erro]="erro('senioridade')"
      >
        <app-seletor-opcoes
          formControlName="senioridade"
          aria-labelledby="senioridade-rotulo"
          [opcoes]="senioridades"
          [attr.aria-describedby]="erro('senioridade') ? 'senioridade-erro' : null"
        />
      </app-campo>

      <div class="grid grid-cols-[150px_minmax(0,1fr)] gap-3">
        <app-campo rotulo="Anos de experiência" para="anos" [erro]="erro('anos')">
          <input
            id="anos"
            class="entrada"
            type="number"
            inputmode="numeric"
            min="0"
            max="50"
            formControlName="anos"
            [attr.aria-invalid]="!!erro('anos')"
            [attr.aria-describedby]="erro('anos') ? 'anos-erro' : null"
          />
        </app-campo>
        <app-campo rotulo="Cargo principal" para="cargo" [erro]="erro('cargo')">
          <input
            id="cargo"
            class="entrada"
            type="text"
            placeholder="Ex.: Dev Front-end"
            formControlName="cargo"
            [attr.aria-invalid]="!!erro('cargo')"
            [attr.aria-describedby]="erro('cargo') ? 'cargo-erro' : null"
          />
        </app-campo>
      </div>

      <app-campo rotulo="Skills" para="skills" [erro]="erro('skills')">
        <app-campo-etiquetas
          idEntrada="skills"
          placeholder="+ adicionar skill"
          formControlName="skills"
          [invalido]="!!erro('skills')"
          [descricao]="erro('skills') ? 'skills-erro' : null"
        />
      </app-campo>

      <p class="rounded-campo border-2 border-preto bg-creme px-3 py-2.5 text-sm">
        Confere tudo. A gente só usa o que está aqui, sem inventar.
      </p>
    </div>
  `,
})
export class SecaoDados {
  readonly form = input.required<FormDados>();
  /** Quantas vezes a pessoa tentou avançar. A partir da 1ª, todos os erros aparecem. */
  readonly tentativas = input(0);

  protected readonly senioridades = SENIORIDADES;

  protected erro(campo: keyof FormDados['controls']): string | null {
    const c = this.form().controls[campo];
    if (!c.invalid || (!c.touched && this.tentativas() === 0)) return null;

    switch (campo) {
      case 'senioridade':
        return 'Escolhe sua senioridade.';
      case 'anos':
        return c.hasError('required') ? 'Diz quantos anos.' : 'Use um número de 0 a 50.';
      case 'cargo':
        return 'Diz seu cargo principal.';
      case 'skills':
        return 'Adiciona pelo menos uma skill.';
    }
  }
}
