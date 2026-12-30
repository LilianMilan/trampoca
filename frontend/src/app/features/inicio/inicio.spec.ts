import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Auth } from '../../core/auth/auth';
import { AGORA } from '../../core/tempo/agora';
import { Vagas } from '../../core/vagas/vagas';
import { Inicio } from './inicio';

describe('Inicio', () => {
  // Segunda-feira, 4 de janeiro de 2027
  const agora = new Date(2027, 0, 4, 9);
  let fixture: ComponentFixture<Inicio>;
  let tela: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AGORA, useValue: () => agora },
        {
          provide: Auth,
          useValue: { usuario: () => ({ nome: 'Lilian', email: 'l@email.com', contaNova: false }) },
        },
      ],
    });
    fixture = TestBed.createComponent(Inicio);
    tela = fixture.nativeElement;
    await fixture.whenStable();
  });

  const textos = (seletor: string) =>
    [...tela.querySelectorAll(seletor)].map((e) =>
      [...e.children].map((filho) => filho.textContent?.trim()).join(' '),
    );

  it('cumprimenta e resume o que pede atenção', () => {
    expect(tela.querySelector('h1')?.textContent).toContain('Oi, Lilian');
    expect(tela.textContent).toContain('5 vagas em andamento. 1 pede ação hoje.');
    expect(textos('[aria-labelledby=titulo-resumo] li')).toEqual([
      '10 Analisadas',
      '7 Candidatadas',
      '2 Em entrevista',
      '2 Encerradas',
    ]);
  });

  it('lista as tarefas com o prazo e leva para a vaga', () => {
    const primeira = tela.querySelector<HTMLAnchorElement>('a[href="/vagas/4"]')!;

    expect(primeira.textContent).toContain('Mandar follow-up para a Ana');
    expect(primeira.textContent).toContain('hoje');
    expect(tela.textContent).toContain('amanhã, 14h');
  });

  it('mostra o veredito das últimas analisadas', () => {
    expect(tela.textContent).toContain('69% · Vale');
    expect(tela.textContent).toContain('41% · Encaixe baixo');
  });

  it('convida a colar a primeira vaga quando não há nenhuma', async () => {
    TestBed.inject(Vagas).substituir([]);
    await fixture.whenStable();

    expect(tela.textContent).toContain('Nenhuma vaga ainda. Cola a primeira aí.');
    expect(tela.textContent).not.toContain('Pra fazer');
    expect(tela.textContent).toContain('Em breve');
  });
});
