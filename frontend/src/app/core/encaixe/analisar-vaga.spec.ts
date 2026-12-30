import { perfilDeExemplo } from '../perfil/perfil-exemplo';
import { PerfilUsuario } from '../perfil/perfil';
import { analisarVaga, resumirEncaixe } from './analisar-vaga';
import { VAGA_DE_EXEMPLO } from './vaga-exemplo';

describe('analisarVaga', () => {
  let perfil: PerfilUsuario;

  beforeEach(() => {
    perfil = perfilDeExemplo(new Date(2027, 0, 4));
  });

  const itens = (texto: string) =>
    analisarVaga(texto, perfil)!.itens.map(
      (i) => `${i.tecnologia}: ${i.status}${i.diferencial ? '*' : ''}`,
    );

  it('separa o que bate, o que é parcial e o que falta', () => {
    expect(itens(VAGA_DE_EXEMPLO)).toEqual([
      'Angular: bate',
      'TypeScript: bate',
      'RxJS: bate',
      'Testes unitários: bate',
      'Jest: parcial',
      'Kubernetes: falta*',
      'AWS: falta*',
    ]);
  });

  it('calcula o % com diferencial pesando a metade', () => {
    // requisitos: 4 bate + 0,5 parcial = 4,5 de 5; diferenciais: 0 de 1 (2 x 0,5)
    expect(analisarVaga(VAGA_DE_EXEMPLO, perfil)!.encaixe).toBe(75);
  });

  it('lê os detalhes da vaga', () => {
    expect(analisarVaga(VAGA_DE_EXEMPLO, perfil)!.detalhes).toEqual({
      modelo: 'hibrido',
      diasPresenciais: 3,
      cidade: 'São Paulo',
      regime: 'CLT',
      salario: { min: 8000, max: 10000 },
      ingles: 'avancado',
      senioridade: 'pleno',
      anosMinimos: 3,
    });
  });

  it('gera alertas a partir das preferências', () => {
    expect(analisarVaga(VAGA_DE_EXEMPLO, perfil)!.alertas).toEqual([
      'Híbrido 3 dias por semana. Seu máximo é 2.',
      'Pede inglês avançado. Você marcou intermediário.',
    ]);
  });

  it('avisa sobre modelo, cidade, salário, senioridade e anos', () => {
    perfil.preferencias = { ...perfil.preferencias, modelos: ['remoto'], pretensaoClt: 12000 };
    const vaga = `Dev Angular Sênior
Requisitos: 8 anos de experiência com Angular.
Presencial em Campinas. CLT. Salário: R$ 9 a 11 mil.`;

    expect(analisarVaga(vaga, perfil)!.alertas).toEqual([
      'Vaga presencial. Você marcou remoto.',
      'Escritório em Campinas, fora das suas cidades.',
      'Paga R$ 9 a 11 mil. Sua pretensão CLT é R$ 12.000.',
      'Vaga sênior. Seu perfil está como pleno.',
      'Pede 8 anos de experiência. Você tem 5.',
    ]);
  });

  it('não confunde palavras parecidas', () => {
    const texto = 'Vaga com JavaScript, GitHub e Reactividade no front';

    expect(itens(texto)).toEqual(['JavaScript: parcial']);
  });

  it('reconhece skill do perfil que não está no catálogo', () => {
    perfil.dados = { ...perfil.dados, skills: ['Angular', 'Ionic'] };

    expect(itens('Requisitos: Angular e Ionic')).toEqual(['Angular: bate', 'Ionic: bate']);
  });

  it('não acha salário no vale-refeição', () => {
    const vaga = 'Requisitos: Angular\nBenefícios: VR de R$ 1.200 por mês';

    expect(analisarVaga(vaga, perfil)!.detalhes.salario).toBeNull();
  });

  it('devolve null quando não há nenhuma tecnologia', () => {
    expect(analisarVaga('Bom dia! Segue meu currículo.', perfil)).toBeNull();
  });
});

describe('resumirEncaixe', () => {
  const perfil = perfilDeExemplo(new Date(2027, 0, 4));

  it('explica o veredito', () => {
    const analise = analisarVaga(VAGA_DE_EXEMPLO, perfil)!;

    expect(resumirEncaixe(analise, 65)).toBe(
      'Bate no principal: Angular, TypeScript e RxJS. Não falta nada do que a vaga exige.',
    );
    expect(resumirEncaixe(analise, 80)).toBe(
      'Muita coisa é só parcial. Bate: Angular, TypeScript e RxJS.',
    );
  });
});
