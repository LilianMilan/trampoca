import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Lembrete } from '../../core/vagas/vaga';

/** "2027-01-08" (valor do <input type="date">) + "14:30" opcional → Date local. */
export function montarData(dia: string, hora: string): Date | null {
  const [a, m, d] = dia.split('-').map(Number);
  if (!a || !m || !d) return null;
  const [h, min] = hora ? hora.split(':').map(Number) : [0, 0];
  return new Date(a, m - 1, d, h, min);
}

/** "2027-01-08", para preencher o <input type="date">. */
export function paraCampoData(data: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}`;
}

/** Validador: o dia não pode ser antes de hoje. */
export function naoNoPassado(agora: () => Date): ValidatorFn {
  return (controle: AbstractControl<string>): ValidationErrors | null => {
    if (!controle.value) return null;
    return controle.value < paraCampoData(agora()) ? { passado: true } : null;
  };
}

export function novoLembrete(titulo: string, dia: string, hora: string): Lembrete | null {
  const data = montarData(dia, hora);
  return data ? { titulo: titulo.trim(), data, comHora: !!hora } : null;
}
