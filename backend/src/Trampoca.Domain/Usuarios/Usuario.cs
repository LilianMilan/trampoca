namespace Trampoca.Domain.Usuarios;

/// <summary>
/// Quem usa o Trampoca. A senha nunca chega aqui em texto: só o hash, feito na infraestrutura.
/// </summary>
public sealed class Usuario
{
    public const int TamanhoMaximoNome = 80;
    public const int TamanhoMaximoEmail = 254;

    public Guid Id { get; private set; }
    public string Nome { get; private set; } = "";

    /// <summary>Sempre minúsculo e sem espaços nas pontas: "Ana@Email.com " vira "ana@email.com".</summary>
    public string Email { get; private set; } = "";

    public string SenhaHash { get; private set; } = "";
    public DateTimeOffset CriadoEm { get; private set; }

    private Usuario() { }

    public static Usuario Criar(string nome, string email, string senhaHash, DateTimeOffset agora)
    {
        var limpo = nome?.Trim() ?? "";
        if (limpo.Length == 0)
        {
            throw new DominioException("Diz o seu nome.");
        }
        if (limpo.Length > TamanhoMaximoNome)
        {
            throw new DominioException($"O nome pode ter até {TamanhoMaximoNome} letras.");
        }
        if (string.IsNullOrWhiteSpace(senhaHash))
        {
            throw new DominioException("Falta a senha.");
        }

        return new Usuario
        {
            Id = Guid.CreateVersion7(agora),
            Nome = limpo,
            Email = NormalizarEmail(email),
            SenhaHash = senhaHash,
            CriadoEm = agora,
        };
    }

    /// <summary>Quando o algoritmo de hash fica mais forte, a senha é refeita no próximo login.</summary>
    public void TrocarHashDaSenha(string novoHash) => SenhaHash = novoHash;

    public static string NormalizarEmail(string email)
    {
        var normalizado = email?.Trim().ToLowerInvariant() ?? "";
        var arroba = normalizado.IndexOf('@');
        if (arroba <= 0 || arroba == normalizado.Length - 1 || normalizado.Length > TamanhoMaximoEmail)
        {
            throw new DominioException("Esse e-mail parece incompleto.");
        }
        return normalizado;
    }
}
