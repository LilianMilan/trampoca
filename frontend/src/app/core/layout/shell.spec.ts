import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { routes } from '../../app.routes';
import { Auth } from '../auth/auth';

describe('Shell', () => {
  let harness: RouterTestingHarness;
  let tela: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    await firstValueFrom(TestBed.inject(Auth).entrar({ email: 'lilian@email.com', senha: 'x' }));
    harness = await RouterTestingHarness.create('/inicio');
    tela = harness.fixture.nativeElement;
  });

  it('marca a página atual nos dois menus', () => {
    const atuais = [...tela.querySelectorAll('[aria-current=page]')].map((a) =>
      a.textContent?.trim(),
    );

    expect(atuais).toEqual(['Início', 'Início']);
  });

  it('mostra a inicial do nome e sai da conta pelo menu', async () => {
    const conta = tela.querySelector<HTMLButtonElement>('[aria-label="Conta de Lilian"]')!;
    expect(conta.textContent?.trim()).toBe('L');

    conta.click();
    await harness.fixture.whenStable();
    const sair = [...document.querySelectorAll<HTMLButtonElement>('[role=menuitem]')].find(
      (b) => b.textContent?.trim() === 'Sair',
    )!;
    sair.click();
    await harness.fixture.whenStable();

    expect(TestBed.inject(Auth).autenticado()).toBe(false);
    expect(TestBed.inject(Router).url).toBe('/entrar');
  });
});
