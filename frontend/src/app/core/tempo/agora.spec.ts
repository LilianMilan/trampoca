import { diasAte, quando } from './agora';

describe('quando', () => {
  // Segunda-feira, 4 de janeiro de 2027, 9h
  const agora = new Date(2027, 0, 4, 9);

  it('conta dias de calendário, não de 24 horas', () => {
    expect(diasAte(new Date(2027, 0, 4, 23, 59), agora)).toBe(0);
    expect(diasAte(new Date(2027, 0, 5, 0, 1), agora)).toBe(1);
  });

  it('escreve prazos do jeito que a gente fala', () => {
    expect(quando(new Date(2027, 0, 4, 18), agora)).toBe('hoje');
    expect(quando(new Date(2027, 0, 5, 14), agora, true)).toBe('amanhã, 14h');
    expect(quando(new Date(2027, 0, 8, 10, 30), agora, true)).toBe('sexta, 10h30');
    expect(quando(new Date(2027, 0, 12), agora)).toBe('12/01');
    expect(quando(new Date(2027, 0, 3), agora)).toBe('atrasado');
  });
});
