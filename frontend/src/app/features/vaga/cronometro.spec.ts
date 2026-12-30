import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Cronometro } from './cronometro';

describe('Cronometro', () => {
  let fixture: ComponentFixture<Cronometro>;
  let tela: HTMLElement;
  const mostrador = () => tela.querySelector('[role=timer]')?.textContent?.trim();
  const botao = (texto: string) =>
    [...tela.querySelectorAll('button')].find((b) => b.textContent?.trim() === texto)!;
  const passar = (segundos: number) => {
    vi.advanceTimersByTime(segundos * 1000);
    fixture.detectChanges();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(Cronometro);
    tela = fixture.nativeElement;
    fixture.detectChanges();
  });
  afterEach(() => vi.useRealTimers());

  it('conta de 60 para baixo, pausa e continua', () => {
    expect(mostrador()).toBe('1:00');

    botao('Começar').click();
    passar(3);
    expect(mostrador()).toBe('0:57');

    botao('Pausar').click();
    passar(5);
    expect(mostrador()).toBe('0:57');
    expect(botao('Continuar')).toBeDefined();
  });

  it('fica rosa nos últimos 10 segundos e avisa quando acaba', () => {
    botao('Começar').click();
    passar(50);
    expect(tela.querySelector('[role=timer]')?.classList).toContain('bg-rosa');

    passar(15);
    expect(mostrador()).toBe('0:00');
    expect(tela.textContent).toContain('Tempo esgotado!');
    expect(botao('Começar')).toBeDefined();
  });

  it('zera para 1:00', () => {
    botao('Começar').click();
    passar(10);
    botao('Zerar').click();
    fixture.detectChanges();

    expect(mostrador()).toBe('1:00');
  });
});
