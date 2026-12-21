import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Auth } from '../../core/auth/auth';
import { Entrar } from './entrar';

describe('Entrar', () => {
  const usuario = { nome: 'Ana', email: 'ana@email.com' };
  const auth = { entrar: vi.fn(), criarConta: vi.fn() };
  const router = { navigateByUrl: vi.fn() };
  let fixture: ComponentFixture<Entrar>;
  let tela: HTMLElement;

  beforeEach(async () => {
    vi.resetAllMocks();
    auth.entrar.mockReturnValue(of(usuario));
    auth.criarConta.mockReturnValue(of(usuario));

    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: auth },
        { provide: Router, useValue: router },
      ],
    });
    fixture = TestBed.createComponent(Entrar);
    tela = fixture.nativeElement;
    await fixture.whenStable();
  });

  async function preencher(id: string, valor: string) {
    const campo = tela.querySelector<HTMLInputElement>(`#${id}`)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function clicar(seletor: string) {
    tela.querySelector<HTMLElement>(seletor)!.click();
    await fixture.whenStable();
  }

  it('mostra os erros e não chama o login com o formulário vazio', async () => {
    await clicar('[type=submit]');

    expect(tela.textContent).toContain('Digite seu e-mail.');
    expect(tela.textContent).toContain('Digite sua senha.');
    expect(tela.querySelector('#email')?.getAttribute('aria-invalid')).toBe('true');
    expect(auth.entrar).not.toHaveBeenCalled();
  });

  it('avisa quando o e-mail está incompleto', async () => {
    await preencher('email', 'ana');
    await preencher('senha', 'segredo');
    await clicar('[type=submit]');

    expect(tela.textContent).toContain('Esse e-mail parece incompleto.');
    expect(auth.entrar).not.toHaveBeenCalled();
  });

  it('entra e vai para o início', async () => {
    await preencher('email', 'ana@email.com');
    await preencher('senha', 'segredo');
    await clicar('[type=submit]');

    expect(auth.entrar).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ana@email.com', senha: 'segredo' }),
    );
    expect(router.navigateByUrl).toHaveBeenCalledWith('/inicio');
  });

  it('exige nome e senha de 8 caracteres só ao criar conta', async () => {
    await clicar('#aba-criar');
    await preencher('email', 'ana@email.com');
    await preencher('senha', 'curta');
    await clicar('[type=submit]');

    expect(tela.textContent).toContain('Conta pra gente seu nome.');
    expect(tela.textContent).toContain('A senha precisa de pelo menos 8 caracteres.');
    expect(auth.criarConta).not.toHaveBeenCalled();

    await clicar('#aba-entrar');
    await clicar('[type=submit]');

    expect(auth.entrar).toHaveBeenCalled();
  });

  it('cria a conta com os dados preenchidos', async () => {
    await clicar('#aba-criar');
    await preencher('nome', 'Ana');
    await preencher('email', 'ana@email.com');
    await preencher('senha', 'segredo123');
    await clicar('[type=submit]');

    expect(auth.criarConta).toHaveBeenCalledWith({
      nome: 'Ana',
      email: 'ana@email.com',
      senha: 'segredo123',
    });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/inicio');
  });

  it('avisa e libera o botão quando o login falha', async () => {
    auth.entrar.mockReturnValue(throwError(() => new Error('fora do ar')));
    await preencher('email', 'ana@email.com');
    await preencher('senha', 'segredo');
    await clicar('[type=submit]');

    expect(tela.querySelector('[role=status]')?.textContent).toContain('Não deu certo agora.');
    expect(tela.querySelector<HTMLButtonElement>('[type=submit]')?.disabled).toBe(false);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});
