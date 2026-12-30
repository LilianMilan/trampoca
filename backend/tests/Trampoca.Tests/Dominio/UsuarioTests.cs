using Trampoca.Domain;
using Trampoca.Domain.Usuarios;

namespace Trampoca.Tests.Dominio;

public class UsuarioTests
{
    private static readonly DateTimeOffset Agora = new(2027, 1, 4, 12, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Email_fica_minusculo_e_sem_espacos()
    {
        var usuario = Usuario.Criar(" Ana ", "  Ana.Souza@Email.COM ", "hash", Agora);

        Assert.Equal("ana.souza@email.com", usuario.Email);
        Assert.Equal("Ana", usuario.Nome);
    }

    [Theory]
    [InlineData("ana")]
    [InlineData("@email.com")]
    [InlineData("ana@")]
    public void Email_incompleto_quebra_a_regra(string email)
    {
        var erro = Assert.Throws<DominioException>(() => Usuario.Criar("Ana", email, "hash", Agora));

        Assert.Equal("Esse e-mail parece incompleto.", erro.Message);
    }

    [Fact]
    public void Nome_e_obrigatorio()
    {
        var erro = Assert.Throws<DominioException>(() => Usuario.Criar("  ", "ana@email.com", "hash", Agora));

        Assert.Equal("Diz o seu nome.", erro.Message);
    }
}
