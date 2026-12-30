import { Component, computed, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { DIAS_PRESENCIAIS, MODELOS_TRABALHO, NIVEIS_INGLES } from '../../core/perfil/perfil';
import { CampoEtiquetas } from '../../shared/ui/campo-etiquetas';
import { Campo } from '../../shared/ui/campo';
import { Moeda } from '../../shared/ui/moeda';
import { SeletorOpcoes } from '../../shared/ui/seletor-opcoes';
import { FormPreferencias } from './form-perfil';

type CampoComErro = 'pretensaoClt' | 'pretensaoPj' | 'modelos' | 'cidades' | 'dias' | 'ingles';

/** Pretensão, modelo de trabalho, cidades, dias presenciais, inglês e corte do veredito. */
@Component({
  selector: 'app-secao-preferencias',
  imports: [ReactiveFormsModule, Campo, CampoEtiquetas, Moeda, SeletorOpcoes],
  templateUrl: './secao-preferencias.html',
})
export class SecaoPreferencias {
  readonly form = input.required<FormPreferencias>();
  readonly tentativas = input(0);

  protected readonly modelosTrabalho = MODELOS_TRABALHO;
  protected readonly niveisIngles = NIVEIS_INGLES;
  protected readonly dias = DIAS_PRESENCIAIS;

  protected readonly c = computed(() => this.form().controls);

  protected mostraCidades(): boolean {
    const modelos = this.c().modelos.value;
    return modelos.includes('hibrido') || modelos.includes('presencial');
  }

  protected mostraDias(): boolean {
    return this.c().modelos.value.includes('hibrido');
  }

  protected erro(campo: CampoComErro): string | null {
    const c = this.c();
    const visivel = (tocado: boolean) => tocado || this.tentativas() > 0;

    switch (campo) {
      case 'pretensaoClt':
      case 'pretensaoPj':
        return c[campo].invalid && visivel(c[campo].touched) ? 'Use um valor positivo.' : null;
      case 'modelos':
        return c.modelos.invalid && visivel(c.modelos.touched) ? 'Escolhe pelo menos um.' : null;
      case 'cidades':
        return this.form().hasError('cidades') && visivel(c.cidades.touched)
          ? 'Adiciona pelo menos uma cidade.'
          : null;
      case 'dias':
        return this.form().hasError('dias') && visivel(c.maxDiasPresenciais.touched)
          ? 'Escolhe o máximo de dias.'
          : null;
      case 'ingles':
        return c.ingles.invalid && visivel(c.ingles.touched)
          ? 'Escolhe seu nível de inglês.'
          : null;
    }
  }
}
