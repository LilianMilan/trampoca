import { FormControl } from '@angular/forms';
import { perfilDeExemplo } from '../../core/perfil/perfil-exemplo';
import { vagasDeExemplo } from '../../core/vagas/vagas-exemplo';
import { montarColinha, pitchSugerido, segundosFalando } from './colinha';
import { montarData, naoNoPassado } from './lembrete-form';

const agora = new Date(2027, 0, 4, 9);
const vagas = vagasDeExemplo(agora);
const arara = vagas.find((v) => v.empresa === 'Fintech Arara')!;
const semAnalise = { ...vagas.find((v) => v.empresa === 'Loja Pitanga')!, analise: undefined };

describe('montarColinha', () => {
  it('reorganiza a análise: o que pede, onde brilha e o que preparar', () => {
    const colinha = montarColinha(arara);

    expect(colinha.pede).toEqual(['Angular', 'TypeScript', 'RxJS', 'Testes unitários', 'Jest']);
    expect(colinha.brilha).toEqual(['Angular', 'TypeScript', 'RxJS', 'Testes unitários']);
    expect(colinha.prepare.map((p) => p.tecnologia)).toEqual(['Jest', 'Kubernetes', 'AWS']);
    expect(colinha.perguntas).toContain('Os dias no escritório são fixos ou dá para escolher?');
  });

  it('sem análise, sobram só as perguntas para fazer', () => {
    const colinha = montarColinha(semAnalise);

    expect(colinha.pede).toEqual([]);
    expect(colinha.perguntas.length).toBe(3);
  });
});

describe('pitchSugerido', () => {
  const perfil = perfilDeExemplo(agora);

  it('usa só o perfil e o que bate na vaga, e deixa o resto entre colchetes', () => {
    const pitch = pitchSugerido(perfil, arara);

    expect(pitch).toContain('Sou Dev Front-end pleno, com 5 anos de experiência.');
    expect(pitch).toContain(
      'trabalho com Angular, TypeScript e RxJS, que é o que a vaga da Fintech Arara pede.',
    );
    expect(pitch).toContain('[conte um projeto seu, com um número]');
  });

  it('sem análise, usa as primeiras skills do perfil', () => {
    expect(pitchSugerido(perfil, semAnalise)).toContain(
      'trabalho com Angular, TypeScript e React.',
    );
  });
});

describe('segundosFalando', () => {
  it('conta 150 palavras por minuto', () => {
    expect(segundosFalando(Array(150).fill('palavra').join(' '))).toBe(60);
    expect(segundosFalando('   ')).toBe(0);
  });
});

describe('formulário de lembrete', () => {
  it('monta a data local a partir do dia e da hora', () => {
    expect(montarData('2027-01-08', '14:30')).toEqual(new Date(2027, 0, 8, 14, 30));
    expect(montarData('2027-01-08', '')).toEqual(new Date(2027, 0, 8));
    expect(montarData('', '')).toBeNull();
  });

  it('não aceita dia no passado', () => {
    const campo = new FormControl('2027-01-03', { validators: naoNoPassado(() => agora) });
    expect(campo.hasError('passado')).toBe(true);

    campo.setValue('2027-01-04');
    expect(campo.valid).toBe(true);
  });
});
