import { TestBed } from '@angular/core/testing';
import { NonNullableFormBuilder } from '@angular/forms';
import { criarFormPerfil } from './form-perfil';

describe('formulário do perfil', () => {
  const criar = () => criarFormPerfil(TestBed.inject(NonNullableFormBuilder)).controls.preferencias;

  it('só remoto não pede cidades nem dias', () => {
    const prefs = criar();
    prefs.patchValue({ modelos: ['remoto'], ingles: 'basico' });

    expect(prefs.valid).toBe(true);
  });

  it('híbrido pede cidades e máximo de dias', () => {
    const prefs = criar();
    prefs.patchValue({ modelos: ['hibrido'], ingles: 'basico' });

    expect(prefs.errors).toEqual({ cidades: true, dias: true });

    prefs.patchValue({ cidades: ['Santos'], maxDiasPresenciais: 2 });
    expect(prefs.valid).toBe(true);
  });

  it('presencial pede cidades, mas não dias', () => {
    const prefs = criar();
    prefs.patchValue({ modelos: ['presencial'], ingles: 'basico' });

    expect(prefs.errors).toEqual({ cidades: true });
  });

  it('exige pelo menos um modelo de trabalho', () => {
    const prefs = criar();

    expect(prefs.controls.modelos.hasError('vazia')).toBe(true);
  });
});
