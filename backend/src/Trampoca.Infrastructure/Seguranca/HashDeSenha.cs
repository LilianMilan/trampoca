using Microsoft.AspNetCore.Identity;
using Trampoca.Domain.Usuarios;

namespace Trampoca.Infrastructure.Seguranca;

public enum ResultadoDaSenha
{
    Errada,
    Certa,
    /// <summary>Certa, mas foi feita com um algoritmo antigo: vale refazer o hash.</summary>
    CertaPrecisaRefazer,
}

/// <summary>
/// Hash de senha com o PasswordHasher do ASP.NET Core Identity (PBKDF2 com sal e muitas rodadas).
/// O hash não tem volta: para conferir, faz o hash da senha digitada e compara.
/// </summary>
public sealed class HashDeSenha
{
    private readonly PasswordHasher<Usuario> _hasher = new();
    private readonly Lazy<string> _hashDeMentira;

    public HashDeSenha() => _hashDeMentira = new(() => Gerar(Guid.NewGuid().ToString()));

    public string Gerar(string senha) => _hasher.HashPassword(null!, senha);

    public ResultadoDaSenha Conferir(string hash, string senha) =>
        _hasher.VerifyHashedPassword(null!, hash, senha) switch
        {
            PasswordVerificationResult.Success => ResultadoDaSenha.Certa,
            PasswordVerificationResult.SuccessRehashNeeded => ResultadoDaSenha.CertaPrecisaRefazer,
            _ => ResultadoDaSenha.Errada,
        };

    /// <summary>Faz o mesmo trabalho de conferir uma senha, sem conta nenhuma (veja o login).</summary>
    public void ConferirSemConta(string senha) => Conferir(_hashDeMentira.Value, senha);
}
