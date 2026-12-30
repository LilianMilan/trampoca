using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Trampoca.Domain.Usuarios;

namespace Trampoca.Api.Autenticacao;

public sealed record TokenGerado(string Token, DateTimeOffset ExpiraEm);

/// <summary>Cria o JWT: um texto assinado que diz "esta é a conta X, até tal hora".</summary>
public sealed class GeradorDeToken(IOptions<JwtOpcoes> opcoes, TimeProvider relogio)
{
    public TokenGerado Gerar(Usuario usuario)
    {
        var jwt = opcoes.Value;
        var agora = relogio.GetUtcNow();
        var expiraEm = agora.AddMinutes(jwt.ValidadeEmMinutos);

        var descricao = new SecurityTokenDescriptor
        {
            Issuer = jwt.Emissor,
            Audience = jwt.Publico,
            IssuedAt = agora.UtcDateTime,
            NotBefore = agora.UtcDateTime,
            Expires = expiraEm.UtcDateTime,
            // Só o necessário: o token pode ser lido por qualquer um (só não pode ser alterado).
            Claims = new Dictionary<string, object>
            {
                [JwtRegisteredClaimNames.Sub] = usuario.Id.ToString(),
                [JwtRegisteredClaimNames.Name] = usuario.Nome,
                [JwtRegisteredClaimNames.Email] = usuario.Email,
                [JwtRegisteredClaimNames.Jti] = Guid.NewGuid().ToString(),
            },
            SigningCredentials = new SigningCredentials(Chave(jwt), SecurityAlgorithms.HmacSha256),
        };

        // As datas vêm do nosso relógio (que os testes controlam), não do relógio do sistema.
        var token = new JsonWebTokenHandler { SetDefaultTimesOnTokenCreation = false }.CreateToken(descricao);
        return new TokenGerado(token, expiraEm);
    }

    public static SymmetricSecurityKey Chave(JwtOpcoes jwt) => new(Encoding.UTF8.GetBytes(jwt.Chave));
}
