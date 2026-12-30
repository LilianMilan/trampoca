import { DestroyRef, Signal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { debounceTime, tap } from 'rxjs';

export type EstadoSalvar = 'salvo' | 'pendente';

/**
 * Salva o campo um pouco depois que a pessoa para de digitar (debounce), em vez de a cada tecla.
 * Se a tela fechar antes disso, salva na hora, para não perder as últimas letras.
 */
export function salvarAoDigitar(
  controle: FormControl<string>,
  salvar: (valor: string) => void,
  destroyRef: DestroyRef,
  espera = 400,
): Signal<EstadoSalvar> {
  const estado = signal<EstadoSalvar>('salvo');
  let ultimoSalvo = controle.value;

  const gravar = (valor: string) => {
    if (valor !== ultimoSalvo) {
      ultimoSalvo = valor;
      salvar(valor);
    }
    estado.set('salvo');
  };

  controle.valueChanges
    .pipe(
      tap(() => estado.set('pendente')),
      debounceTime(espera),
      takeUntilDestroyed(destroyRef),
    )
    .subscribe(gravar);
  destroyRef.onDestroy(() => gravar(controle.value));

  return estado.asReadonly();
}
