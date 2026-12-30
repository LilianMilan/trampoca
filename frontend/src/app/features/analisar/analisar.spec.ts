import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { analisarVaga } from '../../core/encaixe/analisar-vaga';
import { Analises, VagaSemTecnologias } from '../../core/encaixe/analises';
import { VAGA_DE_EXEMPLO } from '../../core/encaixe/vaga-exemplo';
import { perfilDeExemplo } from '../../core/perfil/perfil-exemplo';
import { Perfis } from '../../core/perfil/perfis';
import { Vagas } from '../../core/vagas/vagas';
import { Analisar } from './analisar';

describe('Analisar', () => {
  const analise = analisarVaga(VAGA_DE_EXEMPLO, perfilDeExemplo(new Date(2027, 0, 4)))!;
  const analises = { analisar: vi.fn() };
  const vagas = { adicionar: vi.fn() };
  const router = { navigateByUrl: vi.fn() };
  const corte = signal(65);
  let fixture: ComponentFixture<Analisar>;
  let tela: HTMLElement;

  beforeEach(async () => {
    vi.resetAllMocks();
    corte.set(65);
    analises.analisar.mockReturnValue(of(analise));
    TestBed.configureTestingModule({
      providers: [
        { provide: Analises, useValue: analises },
        { provide: Vagas, useValue: vagas },
        { provide: Router, useValue: router },
        { provide: Perfis, useValue: { corte } },
      ],
    });
    fixture = TestBed.createComponent(Analisar);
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
  const escrever = async (id: string, valor: string) => {
    const campo = tela.querySelector<HTMLInputElement>(`#${id}`)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    await render();
  };

  it('pede o texto inteiro da vaga', async () => {
    await escrever('texto', 'Vaga de Angular');
    await clicar('Analisar encaixe');

    expect(tela.textContent).toContain('Esse texto está curto.');
    expect(analises.analisar).not.toHaveBeenCalled();
  });

  it('analisa e mostra o resultado com veredito, alertas e colunas', async () => {
    await clicar('Usar um exemplo');
    await clicar('Analisar encaixe');

    expect(analises.analisar).toHaveBeenCalledWith(VAGA_DE_EXEMPLO);
    expect(tela.textContent).toContain('75%');
    expect(tela.textContent).toContain('Vale se candidatar');
    expect(tela.textContent).toContain('Pede inglês avançado. Você marcou intermediário.');
    expect(tela.textContent).toContain('Bate (4)');
    expect(tela.textContent).toContain('Parcial (1)');
    expect(tela.textContent).toContain('Falta (2)');
    expect(tela.querySelector<HTMLInputElement>('#empresa')?.value).toBe('Fintech Arara');
  });

  it('usa o corte do perfil no veredito', async () => {
    corte.set(80);
    await clicar('Usar um exemplo');
    await clicar('Analisar encaixe');

    expect(tela.textContent).toContain('Encaixe baixo');
  });

  it('salva no quadro com o nome conferido', async () => {
    await clicar('Usar um exemplo');
    await clicar('Analisar encaixe');
    await escrever('empresa', '  Arara Pagamentos ');
    await clicar('Salvar no quadro');

    expect(vagas.adicionar).toHaveBeenCalledWith({
      empresa: 'Arara Pagamentos',
      cargo: 'Desenvolvedor(a) Front-end Pleno',
      analise,
    });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/quadro');
  });

  it('não salva sem o nome da empresa', async () => {
    await clicar('Usar um exemplo');
    await clicar('Analisar encaixe');
    await escrever('empresa', '');
    await clicar('Salvar no quadro');

    expect(tela.textContent).toContain('Diz o nome da empresa.');
    expect(vagas.adicionar).not.toHaveBeenCalled();
  });

  it('descartar volta para o formulário vazio', async () => {
    await clicar('Usar um exemplo');
    await clicar('Analisar encaixe');
    await clicar('Descartar');

    expect(tela.querySelector<HTMLTextAreaElement>('#texto')?.value).toBe('');
    expect(vagas.adicionar).not.toHaveBeenCalled();
  });

  it('avisa quando o texto não tem tecnologias', async () => {
    analises.analisar.mockReturnValue(throwError(() => new VagaSemTecnologias()));
    await escrever('texto', 'x'.repeat(100));
    await clicar('Analisar encaixe');

    expect(tela.textContent).toContain('Não achamos nenhuma tecnologia nesse texto.');
  });

  it('explica que o link ainda não funciona', async () => {
    await clicar('Link');
    await escrever('link', 'https://vagas.empresa.com/123');
    await clicar('Analisar encaixe');

    expect(tela.textContent).toContain('Ler direto do link ainda não funciona.');
    expect(analises.analisar).not.toHaveBeenCalled();
  });
});
