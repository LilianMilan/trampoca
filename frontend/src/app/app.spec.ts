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

  it('manda para /entrar quem não fez login', async () => {
    await RouterTestingHarness.create('/inicio');

    expect(TestBed.inject(Router).url).toBe('/entrar');
  });

  it('abre o início para quem fez login', async () => {
    await firstValueFrom(TestBed.inject(Auth).entrar({ email: 'ana@email.com', senha: 'segredo' }));

    const harness = await RouterTestingHarness.create('/inicio');

    expect(TestBed.inject(Router).url).toBe('/inicio');
    expect(harness.routeNativeElement?.textContent).toContain('Oi, Ana');
  });
});
