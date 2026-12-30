import { veredito } from './vaga';
import { vagasDeExemplo } from './vagas-exemplo';

describe('vagasDeExemplo', () => {
  const vagas = vagasDeExemplo(new Date(2027, 0, 4, 9));
  const porEmpresa = (empresa: string) => vagas.find((v) => v.empresa === empresa)!;

  it('toda vaga tem análise, e o % do cartão é o da análise', () => {
    for (const vaga of vagas) {
      expect(vaga.analise, vaga.empresa).toBeDefined();
      expect(vaga.encaixe, vaga.empresa).toBe(vaga.analise!.encaixe);
      expect(vaga.analise!.empresaSugerida, vaga.empresa).toBe(vaga.empresa);
    }
  });

  it('mantém os % que o quadro já mostrava', () => {
    expect(vagas.map((v) => `${v.empresa} ${v.encaixe}%`)).toEqual([
      'Agro Jatobá 69%',
      'Banco Caju 41%',
      'Mercado Ingá 66%',
      'Fintech Arara 75%',
      'Edtech Murici 71%',
      'Logística Pequi 74%',
      'Loja Pitanga 82%',
      'Saúde Ipê 70%',
      'Seguros Baru 58%',
      'Mídia Umbu 67%',
    ]);
  });

  it('a demo mostra os dois vereditos', () => {
    const vereditos = new Set(vagas.map((v) => veredito(v.encaixe)));

    expect(vereditos).toEqual(new Set(['vale', 'baixo']));
  });

  it('cada vaga tem bate, falta e alertas coerentes com o texto', () => {
    const banco = porEmpresa('Banco Caju').analise!;
    expect(banco.itens.filter((i) => i.status === 'falta').map((i) => i.tecnologia)).toEqual([
      'Micro-frontends',
      'Java',
      'Spring',
      'Kubernetes',
    ]);
    expect(banco.alertas).toEqual([
      'Híbrido 3 dias por semana. Seu máximo é 2.',
      'Escritório em Curitiba, fora das suas cidades.',
      'Pede inglês avançado. Você marcou intermediário.',
    ]);

    expect(porEmpresa('Mercado Ingá').analise!.alertas).toEqual([
      'Vaga sênior. Seu perfil está como pleno.',
      'Pede 6 anos de experiência. Você tem 5.',
    ]);
    expect(porEmpresa('Seguros Baru').analise!.alertas).toEqual([
      'Vaga presencial. Você marcou remoto e híbrido.',
    ]);
  });
});
