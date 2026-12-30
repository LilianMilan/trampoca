using System.ComponentModel.DataAnnotations;

namespace Trampoca.Api.Autenticacao;

/// <summary>
/// Configuração do token, lida da seção "Jwt". A chave nunca fica no código:
/// no computador vem do appsettings.Development.json; em produção, de um segredo (variável Jwt__Chave).
/// </summary>
public sealed class JwtOpcoes
{
    public const string Secao = "Jwt";

    /// <summary>Quem emite o token (esta API).</summary>
    [Required]
    public string Emissor { get; init; } = "";

    /// <summary>Para quem o token vale (o front).</summary>
    [Required]
    public string Publico { get; init; } = "";

    /// <summary>Segredo que assina o token. HMAC-SHA256 pede pelo menos 32 bytes.</summary>
    [Required(ErrorMessage = "Falta a chave do JWT (Jwt:Chave).")]
    [MinLength(32, ErrorMessage = "A chave do JWT precisa de pelo menos 32 caracteres.")]
    public string Chave { get; init; } = "";

    [Range(1, 24 * 60)]
    public int ValidadeEmMinutos { get; init; } = 480;
}
