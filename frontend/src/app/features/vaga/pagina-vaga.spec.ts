import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Auth } from '../../core/auth/auth';
import { AGORA } from '../../core/tempo/agora';
import { Vagas } from '../../core/vagas/vagas';
import { PaginaVaga } from './pagina-vaga';

describe('PaginaVaga', () => {
  const agora = new Date(2027, 0, 4, 9); // segunda-feira
  let harness: RouterTestingHarness;
  let tela: HTMLElement;

  async function abrir(url: string) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'vagas/:id', component: PaginaVaga }], withComponentInputBinding()),
        { provide: AGORA, useValue: () => agora },
        {
          provide: Auth,
          useValue: { usuario: () => ({ nome: 'L', email: 'l@l.com', contaNova: false }) },
        },
      ],
    });
    harness = await RouterTestingHarness.create(url);
    tela = harness.routeNativeElement!;
  }

  const render = () => harness.fixture.whenStable();
  const botao = (texto: string) =>
    [...tela.querySelectorAll('button')].find((b) => b.textContent?.trim() === texto)!;
  const abaAberta = () => tela.querySelector('[role=tab][aria-selected=true]')?.textContent?.trim();
  const escrever = async (id: string, valor: string) => {
    const campo = tela.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    await render();
  };

  it('mostra empresa, vaga, etapa e encaixe', async () => {
    await abrir('/vagas/4');

    expect(tela.querySelector('h1')?.textContent?.trim()).toBe('Dev Front-end Pleno');
    expect(tela.querySelector('header')?.textContent).toContain('Fintech Arara');
    expect(tela.querySelector('header')?.textContent).toContain('Candidatei');
    expect(tela.querySelector('header')?.textContent).toContain('75% encaixe');
    expect(abaAberta()).toBe('Encaixe');
  });

  it('em entrevista, abre direto a colinha com a data marcada', async () => {
    await abrir('/vagas/7');

    expect(abaAberta()).toBe('Entrevista');
    expect(tela.textContent).toContain('Entrevista técnica · amanhã, 14h');
  });

  it('troca de aba pela URL, sem encher o histórico', async () => {
    await abrir('/vagas/4');
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate');

    botao('Acompanhamento').click();
    await render();

    expect(TestBed.inject(Router).url).toBe('/vagas/4?aba=acompanhamento');
    expect(navegar.mock.calls[0][1]).toEqual(expect.objectContaining({ replaceUrl: true }));
    expect(abaAberta()).toBe('Acompanhamento');
  });

  it('muda a etapa pelo menu e avisa', async () => {
    await abrir('/vagas/4');

    tela.querySelector<HTMLButtonElement>('[aria-label^="Etapa:"]')!.click();
    await render();
    const opcao = [...document.querySelectorAll<HTMLButtonElement>('[role=menuitemradio]')].find(
      (b) => b.textContent?.includes('Em conversa'),
    )!;
    expect(
      document.querySelector('[role=menuitemradio][aria-checked=true]')?.textContent,
    ).toContain('Candidatei');

    opcao.click();
    await render();

    expect(TestBed.inject(Vagas).buscar(4)?.etapa).toBe('em-conversa');
    expect(tela.textContent).toContain('Fintech Arara foi para Em conversa.');
  });

  describe('Encaixe', () => {
    it('mostra o que bate, é parcial e falta quando a vaga tem análise', async () => {
      await abrir('/vagas/4?aba=encaixe');

      expect(tela.textContent).toContain('Vale se candidatar');
      expect(tela.textContent).toContain('Fica de olho');
      expect(tela.textContent).toContain('Ver o texto da vaga');
    });

    it('mostra o veredito de encaixe baixo', async () => {
      await abrir('/vagas/2?aba=encaixe');

      expect(tela.textContent).toContain('41%');
      expect(tela.textContent).toContain('Encaixe baixo');
      expect(tela.textContent).toContain('Escritório em Curitiba, fora das suas cidades.');
    });

    it('explica quando a vaga não tem a análise guardada', async () => {
      await abrir('/vagas/1?aba=encaixe');
      const vagas = TestBed.inject(Vagas);
      vagas.substituir(vagas.lista().map((v) => ({ ...v, analise: undefined })));
      await render();

      expect(tela.textContent).toContain('Análise detalhada indisponível');
      expect(tela.textContent).toContain('69%');
    });
  });

  describe('Respostas', () => {
    it('conta os caracteres e avisa quando passa do limite', async () => {
      await abrir('/vagas/4?aba=respostas');
      const total = TestBed.inject(Vagas).buscar(4)!.respostas[1].texto.length;

      const contadores = [...tela.querySelectorAll('[id$=-contador]')].map((c) =>
        c.textContent?.replace(/\s+/g, ' ').trim(),
      );
      expect(contadores[1]).toBe(`${total} / 500 caracteres · passou ${total - 500}`);
      expect(tela.querySelector('#resposta-2')?.getAttribute('aria-invalid')).toBe('true');
    });

    it('adiciona uma pergunta e salva a resposta enquanto a pessoa digita', async () => {
      await abrir('/vagas/4?aba=respostas');

      botao('+ Colar pergunta do formulário').click();
      await render();
      expect(document.activeElement?.id).toBe('nova-pergunta');

      botao('Adicionar pergunta').click();
      await render();
      expect(tela.textContent).toContain('Cola a pergunta do formulário.');

      await escrever('nova-pergunta', 'Qual sua pretensão?');
      await escrever('limite', '200');
      botao('Adicionar pergunta').click();
      await render();
      expect(document.activeElement?.id).toBe('resposta-3');

      await escrever('resposta-3', 'A combinar.');
      await new Promise((r) => setTimeout(r, 450));
      expect(TestBed.inject(Vagas).buscar(4)?.respostas[2]).toEqual({
        id: 3,
        pergunta: 'Qual sua pretensão?',
        texto: 'A combinar.',
        limite: 200,
      });
    });
  });

  describe('Acompanhamento', () => {
    it('marca follow-up em 3 dias e conclui lembrete', async () => {
      await abrir('/vagas/4?aba=acompanhamento');

      botao('3 dias').click();
      await render();
      expect(tela.textContent).toContain('Follow-up: Fintech Arara · quinta');

      tela
        .querySelector<HTMLButtonElement>('[aria-label="Concluir: Mandar follow-up para a Ana"]')!
        .click();
      await render();
      const linha = [...tela.querySelectorAll('ol li')].map((li) => li.textContent);
      expect(linha.at(-1)).toContain('Mandar follow-up para a Ana');
    });

    it('não aceita lembrete com dia no passado', async () => {
      await abrir('/vagas/4?aba=acompanhamento');

      botao('Outro lembrete').click();
      await render();
      await escrever('lembrete-titulo', 'Entrevista técnica');
      await escrever('lembrete-dia', '2027-01-01');
      botao('Marcar lembrete').click();
      await render();

      expect(tela.textContent).toContain('Escolha hoje ou um dia depois.');
      expect(document.activeElement?.id).toBe('lembrete-dia');
    });

    it('adiciona recrutador', async () => {
      await abrir('/vagas/4?aba=acompanhamento');

      botao('+ Recrutador').click();
      await render();
      await escrever('recrutador-nome', 'Bruno Lima');
      await escrever('recrutador-papel', 'Gestor do time');
      botao('Adicionar').click();
      await render();

      expect(tela.textContent).toContain('Bruno Lima');
      expect(tela.textContent).toContain('Bruno Lima entrou na lista de recrutadores.');
    });
  });

  describe('Entrevista', () => {
    it('sugere um pitch a partir do perfil e mostra quanto tempo leva', async () => {
      await abrir('/vagas/4?aba=entrevista');

      const pitch = tela.querySelector<HTMLTextAreaElement>('#pitch')!;
      expect(pitch.value).toContain('Sou Dev Front-end pleno, com 5 anos de experiência.');
      expect(tela.querySelector('#pitch-duracao')?.textContent).toMatch(/≈ \d+s falando/);
      expect(tela.textContent).toContain('Onde você brilha');
    });
  });
});
