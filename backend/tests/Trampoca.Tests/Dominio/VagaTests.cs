using Trampoca.Domain;
using Trampoca.Domain.Vagas;

namespace Trampoca.Tests.Dominio;

public class VagaTests
{
    private static readonly DateTimeOffset Agora = new(2027, 1, 4, 12, 0, 0, TimeSpan.Zero);
    private static readonly Guid Conta = Guid.CreateVersion7();

    [Fact]
    public void Vaga_nova_comeca_em_quero_aplicar_com_o_evento_de_analise()
    {
        var vaga = Vaga.Criar(Conta, "  Agro Jatobá ", "Dev Angular Pleno", 69, 0, Agora);

        Assert.Equal("Agro Jatobá", vaga.Empresa);
        Assert.Equal(Etapa.QueroAplicar, vaga.Etapa);
        Assert.Equal([new Evento("Vaga analisada", Agora)], vaga.LinhaDoTempo);
        Assert.NotEqual(Guid.Empty, vaga.Id);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(101)]
    public void Encaixe_fora_de_0_a_100_quebra_a_regra(int encaixe)
    {
        var erro = Assert.Throws<DominioException>(() => Vaga.Criar(Conta, "Caju", "Dev", encaixe, 0, Agora));

        Assert.Equal("O encaixe vai de 0 a 100.", erro.Message);
    }

    [Theory]
    [InlineData("", "Dev", "Diz o nome da empresa.")]
    [InlineData("Caju", "   ", "Diz o nome da vaga.")]
    public void Empresa_e_vaga_sao_obrigatorias(string empresa, string cargo, string mensagem)
    {
        var erro = Assert.Throws<DominioException>(() => Vaga.Criar(Conta, empresa, cargo, 50, 0, Agora));

        Assert.Equal(mensagem, erro.Message);
    }

    [Fact]
    public void Vaga_sem_conta_quebra_a_regra()
    {
        var erro = Assert.Throws<DominioException>(() => Vaga.Criar(Guid.Empty, "Caju", "Dev", 50, 0, Agora));

        Assert.Equal("A vaga precisa estar ligada a uma conta.", erro.Message);
    }
}
