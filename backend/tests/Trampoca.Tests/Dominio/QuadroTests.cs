using Trampoca.Domain.Vagas;

namespace Trampoca.Tests.Dominio;

/// <summary>Os mesmos casos do "mover" do front-end (vagas.spec.ts).</summary>
public class QuadroTests
{
    private static readonly DateTimeOffset Ontem = new(2027, 1, 3, 12, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Agora = Ontem.AddDays(1);

    private readonly List<Vaga> _vagas = [];

    private Vaga Nova(string empresa, Etapa etapa = Etapa.QueroAplicar)
    {
        var vaga = Vaga.Criar(empresa, "Dev", 70, Quadro.ProximaPosicao(_vagas.Where(v => v.Etapa == Etapa.QueroAplicar)), Ontem);
        _vagas.Add(vaga);
        if (etapa != Etapa.QueroAplicar)
        {
            Quadro.Mover(vaga, etapa, null, _vagas, Ontem);
        }
        return vaga;
    }

    private string[] Coluna(Etapa etapa) =>
        [.. _vagas.Where(v => v.Etapa == etapa).OrderBy(v => v.Posicao).Select(v => v.Empresa)];

    [Fact]
    public void Leva_a_vaga_para_o_fim_de_outra_etapa()
    {
        var jatoba = Nova("Jatobá");
        Nova("Caju");
        Nova("Pitanga", Etapa.Entrevista);
        Nova("Ipê", Etapa.Entrevista);

        Quadro.Mover(jatoba, Etapa.Entrevista, null, _vagas, Agora);

        Assert.Equal(["Caju"], Coluna(Etapa.QueroAplicar));
        Assert.Equal(["Pitanga", "Ipê", "Jatobá"], Coluna(Etapa.Entrevista));
    }

    [Fact]
    public void Coloca_antes_de_uma_vaga_escolhida()
    {
        var jatoba = Nova("Jatobá");
        Nova("Pitanga", Etapa.Entrevista);
        var ipe = Nova("Ipê", Etapa.Entrevista);

        Quadro.Mover(jatoba, Etapa.Entrevista, ipe.Id, _vagas, Agora);

        Assert.Equal(["Pitanga", "Jatobá", "Ipê"], Coluna(Etapa.Entrevista));
    }

    [Fact]
    public void Reordena_dentro_da_mesma_etapa_sem_mexer_na_linha_do_tempo()
    {
        var jatoba = Nova("Jatobá");
        Nova("Caju");
        var inga = Nova("Ingá");

        Quadro.Mover(inga, Etapa.QueroAplicar, jatoba.Id, _vagas, Agora);

        Assert.Equal(["Ingá", "Jatobá", "Caju"], Coluna(Etapa.QueroAplicar));
        Assert.Single(inga.LinhaDoTempo);
    }

    [Fact]
    public void Funciona_para_etapa_vazia_e_registra_na_linha_do_tempo()
    {
        var arara = Nova("Arara");

        Quadro.Mover(arara, Etapa.Proposta, null, _vagas, Agora);

        Assert.Equal(["Arara"], Coluna(Etapa.Proposta));
        Assert.Equal(new Evento("Recebeu proposta", Agora), arara.LinhaDoTempo[^1]);
    }

    [Fact]
    public void Antes_de_uma_vaga_de_outra_coluna_vai_para_o_fim()
    {
        var jatoba = Nova("Jatobá");
        var caju = Nova("Caju");
        Nova("Pitanga", Etapa.Entrevista);

        Quadro.Mover(jatoba, Etapa.Entrevista, caju.Id, _vagas, Agora);

        Assert.Equal(["Pitanga", "Jatobá"], Coluna(Etapa.Entrevista));
    }

    [Fact]
    public void Coluna_vazia_comeca_na_posicao_zero() =>
        Assert.Equal(0, Quadro.ProximaPosicao([]));
}
