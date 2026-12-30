import {
  AbstractControl,
  NonNullableFormBuilder,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  Curriculo,
  ModeloTrabalho,
  NivelIngles,
  PerfilUsuario,
  Senioridade,
} from '../../core/perfil/perfil';
import { CORTE_PADRAO } from '../../core/vagas/vaga';

const listaNaoVazia = (c: AbstractControl<unknown[]>): ValidationErrors | null =>
  c.value.length ? null : { vazia: true };

/** Regra que cruza campos: híbrido pede cidades e dias; presencial pede cidades. */
const hibridoCompleto = (grupo: AbstractControl): ValidationErrors | null => {
  const { modelos, cidades, maxDiasPresenciais } = grupo.value as {
    modelos: ModeloTrabalho[];
    cidades: string[];
    maxDiasPresenciais: number | null;
  };
  const erros: ValidationErrors = {};
  const temEscritorio = modelos.includes('hibrido') || modelos.includes('presencial');
  if (temEscritorio && cidades.length === 0) erros['cidades'] = true;
  if (modelos.includes('hibrido') && maxDiasPresenciais === null) erros['dias'] = true;
  return Object.keys(erros).length ? erros : null;
};

export function criarFormPerfil(fb: NonNullableFormBuilder) {
  return fb.group({
    dados: fb.group({
      senioridade: fb.control<Senioridade | null>(null, Validators.required),
      anos: fb.control<number | null>(null, [
        Validators.required,
        Validators.min(0),
        Validators.max(50),
      ]),
      cargo: fb.control('', [Validators.required, Validators.pattern(/\S/)]),
      skills: fb.control<string[]>([], listaNaoVazia),
    }),
    preferencias: fb.group(
      {
        pretensaoClt: fb.control<number | null>(null, Validators.min(0)),
        pretensaoPj: fb.control<number | null>(null, Validators.min(0)),
        modelos: fb.control<ModeloTrabalho[]>([], listaNaoVazia),
        cidades: fb.control<string[]>([]),
        maxDiasPresenciais: fb.control<number | null>(null),
        ingles: fb.control<NivelIngles | null>(null, Validators.required),
        corte: fb.control(CORTE_PADRAO),
      },
      { validators: hibridoCompleto },
    ),
  });
}

export type FormPerfil = ReturnType<typeof criarFormPerfil>;
export type FormDados = FormPerfil['controls']['dados'];
export type FormPreferencias = FormPerfil['controls']['preferencias'];

export function paraPerfil(form: FormPerfil, curriculo: Curriculo | null): PerfilUsuario {
  const { dados, preferencias } = form.getRawValue();
  return {
    curriculo,
    dados: { ...dados, cargo: dados.cargo.trim() },
    preferencias,
  };
}

/** Coloca o foco no primeiro campo com erro, depois que a tela mostrar os erros. */
export function focarPrimeiroErro(raiz: HTMLElement): void {
  raiz.querySelector<HTMLElement>('[data-erro] :is(input, button)')?.focus();
}
