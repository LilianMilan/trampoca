import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { Auth } from '../../core/auth/auth';
import { dadosDeExemplo } from '../../core/perfil/perfil-exemplo';
import { Perfis } from '../../core/perfil/perfis';
import { BoasVindas } from './boas-vindas';

describe('BoasVindas', () => {
  const curriculo = { nomeArquivo: 'cv.pdf', lidoEm: new Date(2027, 0, 4) };
  const perfis = {
    salvar: vi.fn((p) => of(p)),
    lerCurriculo: vi.fn(() => of({ curriculo, dados: dadosDeExemplo() })),
  };
  const router = { navigateByUrl: vi.fn() };
  let fixture: ComponentFixture<BoasVindas>;
  let tela: HTMLElement;

  beforeEach(async () => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: Perfis, useValue: perfis },
        { provide: Router, useValue: router },
        {
          provide: Auth,
          useValue: { usuario: signal({ nome: 'Ana', email: 'a@a.com', contaNova: true }) },
        },
      ],
    });
    fixture = TestBed.createComponent(BoasVindas);
    tela = fixture.nativeElement;
    await fixture.whenStable();
  });

  const render = () => fixture.whenStable();
  const botao = (texto: string) =>
    [...tela.querySelectorAll<HTMLButtonElement>('button')].find((b) =>
      b.textContent?.includes(texto),
    )!;
  const clicar = async (texto: string) => {
    botao(texto).click();
    await render();
  };
  const enviarArquivo = async (arquivo: File) => {
    const campo = tela.querySelector<HTMLInputElement>('#arquivo-cv')!;
    Object.defineProperty(campo, 'files', { value: [arquivo], configurable: true });
    campo.dispatchEvent(new Event('change'));
    await render();
  };

  it('lê o CV e mostra o que a IA entendeu para conferir', async () => {
    await enviarArquivo(new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' }));

    expect(perfis.lerCurriculo).toHaveBeenCalled();
    expect(tela.textContent).toContain('O que a IA entendeu');
    expect(tela.querySelector<HTMLInputElement>('#cargo')?.value).toBe('Dev Front-end');
  });

  it('recusa arquivo que não é PDF', async () => {
    await enviarArquivo(new File(['oi'], 'cv.docx'));

    expect(tela.textContent).toContain('Esse arquivo não é PDF.');
    expect(perfis.lerCurriculo).not.toHaveBeenCalled();
  });

  it('não avança sem os dados obrigatórios', async () => {
    await clicar('preencher na mão');
    await clicar('Continuar');

    expect(tela.textContent).toContain('Passo 1 de 2');
    expect(tela.textContent).toContain('Escolhe sua senioridade.');
    expect(tela.textContent).toContain('Adiciona pelo menos uma skill.');
  });

  it('passa pelos 2 passos, salva o perfil e vai para o início', async () => {
    await enviarArquivo(new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' }));
    await clicar('Continuar');

    expect(tela.textContent).toContain('Passo 2 de 2');

    await clicar('Remoto');
    await clicar('Fluente');
    await clicar('Concluir');

    expect(perfis.salvar).toHaveBeenCalledWith(
      expect.objectContaining({
        curriculo,
        preferencias: expect.objectContaining({
          modelos: ['remoto'],
          ingles: 'fluente',
          corte: 65,
        }),
      }),
    );
    expect(router.navigateByUrl).toHaveBeenCalledWith('/inicio');
  });

  it('pede cidades só quando escolhe híbrido', async () => {
    await enviarArquivo(new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' }));
    await clicar('Continuar');

    expect(tela.querySelector('#cidades')).toBeNull();

    await clicar('Híbrido');
    await clicar('Básico');
    await clicar('Concluir');

    expect(tela.textContent).toContain('Adiciona pelo menos uma cidade.');
    expect(tela.textContent).toContain('Escolhe o máximo de dias.');
    expect(perfis.salvar).not.toHaveBeenCalled();
  });
});
