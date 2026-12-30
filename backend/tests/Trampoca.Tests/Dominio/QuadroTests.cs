using Trampoca.Domain.Vagas;

namespace Trampoca.Tests.Dominio;

/// <summary>Os mesmos casos do "mover" do front-end (vagas.spec.ts).</summary>
public class QuadroTests
{
    private static readonly DateTimeOffset Ontem = new(2027, 1, 3, 12, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Agora = Ontem.AddDays(1);

    private static readonly Guid Conta = Guid.CreateVersion7();

    private readonly List<Vaga> _vagas = [];

    private Vaga Nova(string empresa, Etapa etapa = Etapa.QueroAplicar, Guid? conta = null)
    {
        var dona = conta ?? Conta;
        var coluna = _vagas.Where(v => v.Etapa == Etapa.QueroAplicar && v.UsuarioId == dona);
        var vaga = Vaga.Criar(dona, empresa, "Dev", 70, Quadro.ProximaPosicao(coluna), Ontem);
        _vagas.Add(vaga);
        if (etapa != Etapa.QueroAplicar)
        {
            Quadro.Mover(vaga, etapa, null, _vagas, Ontem);
        }
        return vaga;
    }

    private string[] Coluna(Etapa etapa, Guid? conta = null) =>
        [.. _vagas.Where(v => v.Etapa == etapa && v.UsuarioId == (conta ?? Conta)).OrderBy(v => v.Posicao).Select(v => v.Empresa)];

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
    public void Nao_mexe_na_ordem_das_vagas_de_outra_conta()
    {
        var outraConta = Guid.CreateVersion7();
        var jatoba = Nova("Jatobá");
        Nova("Umbu", Etapa.Entrevista, outraConta);
        Nova("Baru", Etapa.Entrevista, outraConta);

        Quadro.Mover(jatoba, Etapa.Entrevista, null, _vagas, Agora);

        // Na coluna dela, a vaga é a primeira (posição 0), e a outra conta continua igual.
        Assert.Equal(0, jatoba.Posicao);
        Assert.Equal(["Umbu", "Baru"], Coluna(Etapa.Entrevista, outraConta));
    }

    [Fact]
    public void Coluna_vazia_comeca_na_posicao_zero() =>
        Assert.Equal(0, Quadro.ProximaPosicao([]));
}
