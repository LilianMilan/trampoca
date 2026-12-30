import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { formatarDigitando, formatarReais, Moeda } from './moeda';

describe('formatarDigitando', () => {
  it.each([
    ['1500', '1.500', 1500],
    ['1.500', '1.500', 1500],
    ['8500,5', '8.500,5', 8500.5],
    ['8500,567', '8.500,56', 8500.56],
    ['0012', '12', 12],
    ['R$ 12a3', '123', 123],
    [',5', '0,5', 0.5],
    ['', '', null],
  ])('"%s" vira "%s"', (digitado, exibido, valor) => {
    expect(formatarDigitando(digitado)).toEqual({ exibido, valor });
  });

  it('formata com centavos', () => {
    expect(formatarReais(12000)).toBe('12.000,00');
  });
});

@Component({
  imports: [ReactiveFormsModule, Moeda],
  template: `<input appMoeda [formControl]="salario" />`,
})
class Host {
  salario = new FormControl<number | null>(null);
}

describe('Moeda', () => {
  it('mostra bonito e guarda o número', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const campo = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    campo.value = '1500';
    campo.dispatchEvent(new Event('input'));
    expect(campo.value).toBe('1.500');
    expect(fixture.componentInstance.salario.value).toBe(1500);

    campo.dispatchEvent(new Event('blur'));
    expect(campo.value).toBe('1.500,00');
  });

  it('mostra o valor que vem do formulário', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.salario.setValue(9000);
    await fixture.whenStable();

    expect((fixture.nativeElement.querySelector('input') as HTMLInputElement).value).toBe(
      '9.000,00',
    );
  });
});
