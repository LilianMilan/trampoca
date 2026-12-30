import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CampoEtiquetas } from './campo-etiquetas';
import { SeletorOpcoes } from './seletor-opcoes';

@Component({
  imports: [ReactiveFormsModule, SeletorOpcoes, CampoEtiquetas],
  template: `
    <app-seletor-opcoes id="um" [opcoes]="opcoes" [formControl]="uma" />
    <app-seletor-opcoes id="varios" [opcoes]="opcoes" [multiplo]="true" [formControl]="varias" />
    <app-campo-etiquetas idEntrada="tags" [formControl]="tags" />
  `,
})
class Host {
  opcoes = [
    { valor: 'a', texto: 'A' },
    { valor: 'b', texto: 'B' },
  ];
  uma = new FormControl<string | null>('a');
  varias = new FormControl<string[]>([]);
  tags = new FormControl<string[]>(['Angular']);
}

describe('controles de formulário', () => {
  let host: Host;
  let tela: HTMLElement;
  let render: () => Promise<void>;

  beforeEach(async () => {
    const fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    tela = fixture.nativeElement;
    render = () => fixture.whenStable();
    await render();
  });

  const botoes = (id: string) => [...tela.querySelectorAll<HTMLButtonElement>(`#${id} button`)];

  it('seletor de uma escolha troca o valor e mostra qual está marcado', async () => {
    expect(botoes('um').map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false']);

    botoes('um')[1].click();
    await render();

    expect(host.uma.value).toBe('b');
    expect(botoes('um').map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
  });

  it('seletor de várias escolhas liga e desliga cada uma', () => {
    botoes('varios')[0].click();
    botoes('varios')[1].click();
    expect(host.varias.value).toEqual(['a', 'b']);

    botoes('varios')[0].click();
    expect(host.varias.value).toEqual(['b']);
  });

  it('etiquetas: adiciona com Enter, ignora repetida e remove', async () => {
    const entrada = tela.querySelector<HTMLInputElement>('#tags')!;
    const digitar = (texto: string) => {
      entrada.value = texto;
      entrada.dispatchEvent(new Event('input'));
      entrada.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    };

    digitar(' RxJS ');
    digitar('angular');
    await render();

    expect(host.tags.value).toEqual(['Angular', 'RxJS']);

    tela.querySelector<HTMLButtonElement>('[aria-label="Remover Angular"]')!.click();
    expect(host.tags.value).toEqual(['RxJS']);
  });

  it('etiquetas: mostra o valor que vem do formulário', async () => {
    host.tags.setValue(['Vue', 'Go']);
    await render();

    expect(tela.querySelector('[aria-label="Remover Go"]')).not.toBeNull();
  });
});
