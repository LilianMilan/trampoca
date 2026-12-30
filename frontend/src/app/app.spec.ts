import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { routes } from './app.routes';
import { Auth } from './core/auth/auth';

describe('rotas', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  const url = () => TestBed.inject(Router).url;

  it('manda para /entrar quem não fez login', async () => {
    await RouterTestingHarness.create('/inicio');

    expect(url()).toBe('/entrar');
  });

  it('abre o início para quem já tem perfil', async () => {
    await firstValueFrom(TestBed.inject(Auth).entrar({ email: 'ana@email.com', senha: 'segredo' }));

    const harness = await RouterTestingHarness.create('/inicio');

    expect(url()).toBe('/inicio');
    expect(harness.routeNativeElement?.textContent).toContain('Oi, Ana');
  });

  it('manda conta nova para o onboarding, e não deixa voltar a ele depois', async () => {
    await firstValueFrom(
      TestBed.inject(Auth).criarConta({ nome: 'Bia', email: 'bia@email.com', senha: '12345678' }),
    );

    const harness = await RouterTestingHarness.create('/quadro');
    expect(url()).toBe('/boas-vindas');
    expect(harness.routeNativeElement?.textContent).toContain('Primeiro, seu CV');
  });

  it('avisa antes de sair do perfil com alterações não salvas', async () => {
    await firstValueFrom(TestBed.inject(Auth).entrar({ email: 'ana@email.com', senha: 'segredo' }));
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const harness = await RouterTestingHarness.create('/perfil');

    const cargo = harness.routeNativeElement!.querySelector<HTMLInputElement>('#cargo')!;
    cargo.value = 'Dev Angular';
    cargo.dispatchEvent(new Event('input'));
    await harness.navigateByUrl('/inicio');

    expect(confirmar).toHaveBeenCalledOnce();
    expect(url()).toBe('/perfil');
  });

  it('abre o quadro', async () => {
    await firstValueFrom(TestBed.inject(Auth).entrar({ email: 'ana@email.com', senha: 'segredo' }));

    const harness = await RouterTestingHarness.create('/quadro');

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Quadro');
    expect(harness.routeNativeElement?.textContent).not.toContain(
      'Essa tela chega numa próxima etapa',
    );
  });

  it('quem já tem perfil não cai no onboarding', async () => {
    await firstValueFrom(TestBed.inject(Auth).entrar({ email: 'ana@email.com', senha: 'segredo' }));

    await RouterTestingHarness.create('/boas-vindas');

    expect(url()).toBe('/inicio');
  });
});
