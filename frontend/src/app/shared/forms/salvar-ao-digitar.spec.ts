import { DestroyRef } from '@angular/core';
import { FormControl } from '@angular/forms';
import { salvarAoDigitar } from './salvar-ao-digitar';

describe('salvarAoDigitar', () => {
  let aoDestruir: (() => void)[];
  const destroyRef = {
    onDestroy: (fn: () => void) => {
      aoDestruir.push(fn);
      return () => {};
    },
  } as unknown as DestroyRef;

  beforeEach(() => {
    aoDestruir = [];
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('salva uma vez só, quando a pessoa para de digitar', () => {
    const campo = new FormControl('', { nonNullable: true });
    const salvar = vi.fn();
    const estado = salvarAoDigitar(campo, salvar, destroyRef);

    campo.setValue('o');
    campo.setValue('oi');
    expect(estado()).toBe('pendente');
    vi.advanceTimersByTime(399);
    expect(salvar).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(salvar).toHaveBeenCalledExactlyOnceWith('oi');
    expect(estado()).toBe('salvo');
  });

  it('salva na hora se a tela fechar antes do tempo, e não repete o que já salvou', () => {
    const campo = new FormControl('igual', { nonNullable: true });
    const salvar = vi.fn();
    salvarAoDigitar(campo, salvar, destroyRef);

    aoDestruir.forEach((fn) => fn());
    expect(salvar).not.toHaveBeenCalled();

    campo.setValue('mudou');
    aoDestruir.forEach((fn) => fn());
    expect(salvar).toHaveBeenCalledExactlyOnceWith('mudou');
  });
});
