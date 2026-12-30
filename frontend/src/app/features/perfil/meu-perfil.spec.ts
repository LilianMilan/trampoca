import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { perfilDeExemplo } from '../../core/perfil/perfil-exemplo';
import { Perfis } from '../../core/perfil/perfis';
import { alteracoesGuard } from './alteracoes-guard';
import { MeuPerfil } from './meu-perfil';

describe('MeuPerfil', () => {
  const perfil = perfilDeExemplo(new Date(2027, 0, 4));
  const perfis = {
    atual: signal(perfil),
    salvar: vi.fn((p) => of(p)),
    lerCurriculo: vi.fn(),
  };
  let fixture: ComponentFixture<MeuPerfil>;
  let tela: HTMLElement;

  beforeEach(async () => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({ providers: [{ provide: Perfis, useValue: perfis }] });
    fixture = TestBed.createComponent(MeuPerfil);
    tela = fixture.nativeElement;
    await fixture.whenStable();
  });

  const salvar = async () => {
    tela.querySelector<HTMLButtonElement>('[type=submit]')!.click();
    await fixture.whenStable();
  };

  it('mostra o perfil atual preenchido', () => {
    expect(tela.querySelector<HTMLInputElement>('#cargo')?.value).toBe('Dev Front-end');
    expect(tela.textContent).toContain('meu-curriculo.pdf');
    expect(tela.querySelector('[aria-label="Remover Santos"]')).not.toBeNull();
  });

  it('salva as alterações', async () => {
    const cargo = tela.querySelector<HTMLInputElement>('#cargo')!;
    cargo.value = 'Dev Angular';
    cargo.dispatchEvent(new Event('input'));
    await salvar();

    expect(perfis.salvar).toHaveBeenCalledWith(
      expect.objectContaining({ dados: expect.objectContaining({ cargo: 'Dev Angular' }) }),
    );
    expect(tela.textContent).toContain('Perfil salvo.');
  });

  it('não salva com erro e leva o foco ao primeiro campo errado', async () => {
    const cargo = tela.querySelector<HTMLInputElement>('#cargo')!;
    cargo.value = '  ';
    cargo.dispatchEvent(new Event('input'));
    await salvar();

    expect(perfis.salvar).not.toHaveBeenCalled();
    expect(tela.textContent).toContain('Diz seu cargo principal.');
    expect(document.activeElement).toBe(cargo);
  });

  it('pede confirmação para sair com alterações não salvas', async () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const sair = () =>
      TestBed.runInInjectionContext(() =>
        alteracoesGuard(fixture.componentInstance, null!, null!, null!),
      );

    expect(sair()).toBe(true);

    tela.querySelector<HTMLButtonElement>('[aria-label="Remover Git"]')!.click();
    await fixture.whenStable();

    expect(sair()).toBe(false);
    expect(confirmar).toHaveBeenCalledOnce();
  });
});
