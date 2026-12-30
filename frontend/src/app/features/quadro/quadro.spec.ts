import { BreakpointObserver } from '@angular/cdk/layout';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Auth } from '../../core/auth/auth';
import { AGORA } from '../../core/tempo/agora';
import { Vagas } from '../../core/vagas/vagas';
import { Quadro } from './quadro';

describe('Quadro', () => {
  const agora = new Date(2027, 0, 4, 9);
  let fixture: ComponentFixture<Quadro>;
  let tela: HTMLElement;

  async function criar(desktop: boolean) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AGORA, useValue: () => agora },
        {
          provide: Auth,
          useValue: { usuario: () => ({ nome: 'L', email: 'l@l.com', contaNova: false }) },
        },
        {
          provide: BreakpointObserver,
          useValue: { observe: () => of({ matches: desktop, breakpoints: {} }) },
        },
      ],
    });
    fixture = TestBed.createComponent(Quadro);
    tela = fixture.nativeElement;
    await fixture.whenStable();
  }

  const render = () => fixture.whenStable();
  const empresas = (seletor = 'app-cartao-vaga') =>
    [...tela.querySelectorAll(seletor)].map((c) => c.querySelector('a span')?.textContent?.trim());
  const coluna = (id: string) => `section[aria-labelledby="coluna-${id}"] app-cartao-vaga`;
  const escrever = async (id: string, valor: string, evento = 'input') => {
    const campo = tela.querySelector<HTMLInputElement>(`#${id}`)!;
    campo.value = valor;
    campo.dispatchEvent(new Event(evento));
    await render();
  };

  describe('no desktop', () => {
    beforeEach(() => criar(true));

    it('mostra as 6 etapas com a contagem', () => {
      const titulos = [...tela.querySelectorAll('h2')].map((h) =>
        h.textContent?.replace(/\s+/g, ' ').trim(),
      );

      expect(titulos).toEqual([
        'Quero aplicar 3 vagas',
        'Candidatei 2 vagas',
        'Em conversa 1 vagas',
        'Entrevista 2 vagas',
        'Proposta 0 vagas',
        'Encerrada 2 vagas',
      ]);
      expect(tela.textContent).toContain('Arraste uma vaga para cá.');
    });

    it('mostra o próximo prazo no rodapé e marca o que é para hoje', () => {
      const arara = [...tela.querySelectorAll('app-cartao-vaga')].find((c) =>
        c.textContent?.includes('Arara'),
      )!;

      expect(arara.textContent).toContain('Mandar follow-up para a Ana: hoje');
      expect(arara.querySelector('article')?.classList).toContain('border-l-8');
      expect(tela.textContent).toContain('Analisada hoje');
    });

    it('busca por empresa ou cargo, sem ligar para acento', async () => {
      await escrever('busca', 'jatoba');

      expect(empresas()).toEqual(['Agro Jatobá']);
    });

    it('filtra pelo corte do perfil, num menu com a opção marcada', async () => {
      const gatilho = tela.querySelector<HTMLButtonElement>('#filtro')!;
      expect(gatilho.getAttribute('aria-label')).toBe('Filtrar por encaixe: Todo encaixe. Trocar');

      gatilho.click();
      await render();
      const opcoes = [...document.querySelectorAll<HTMLElement>('[role=menuitemradio]')];
      expect(opcoes.map((o) => o.getAttribute('aria-checked'))).toEqual(['true', 'false']);
      opcoes.find((o) => o.textContent?.includes('Só o que vale (65% ou mais)'))!.click();
      await render();

      expect(gatilho.textContent).toContain('Só o que vale (65% ou mais)');

      expect(empresas()).not.toContain('Banco Caju');
      expect(empresas()).not.toContain('Seguros Baru');
      expect(empresas()).toContain('Fintech Arara');
    });

    it('move pelo menu "Mover para..." e avisa o leitor de tela', async () => {
      const botao = tela.querySelector<HTMLButtonElement>(
        '[aria-label="Mover Agro Jatobá para outra etapa"]',
      )!;
      botao.click();
      await render();
      [...document.querySelectorAll<HTMLButtonElement>('[role=menuitem]')]
        .find((b) => b.textContent?.trim() === 'Candidatei')!
        .click();
      await render();

      expect(empresas(coluna('candidatei'))).toEqual([
        'Fintech Arara',
        'Edtech Murici',
        'Agro Jatobá',
      ]);
      expect(
        TestBed.inject(Vagas)
          .lista()
          .find((v) => v.id === 1)?.etapa,
      ).toBe('candidatei');
      expect(tela.querySelector('[aria-live]')?.textContent).toBe(
        'Agro Jatobá foi para Candidatei.',
      );
    });
  });

  describe('no celular', () => {
    beforeEach(() => criar(false));

    it('mostra uma etapa por vez, com abas', async () => {
      expect(empresas()).toEqual(['Fintech Arara', 'Edtech Murici']);

      tela.querySelector<HTMLButtonElement>('#aba-entrevista')!.click();
      await render();

      expect(empresas()).toEqual(['Loja Pitanga', 'Saúde Ipê']);
      expect(tela.querySelector('#aba-entrevista')?.getAttribute('aria-selected')).toBe('true');
    });

    it('avisa quando a etapa está vazia', async () => {
      tela.querySelector<HTMLButtonElement>('#aba-proposta')!.click();
      await render();

      expect(tela.textContent).toContain('Nenhuma vaga nessa etapa.');
    });
  });
});
