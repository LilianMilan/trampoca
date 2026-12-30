using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Trampoca.Api.Autenticacao;

/// <summary>Como a API confere o token que chega no cabeçalho Authorization: Bearer ...</summary>
internal sealed class ConfiguracaoDoJwt(IOptions<JwtOpcoes> opcoes, TimeProvider relogio)
    : IConfigureNamedOptions<JwtBearerOptions>
{
    public void Configure(string? name, JwtBearerOptions options)
    {
        var jwt = opcoes.Value;

        // Mantém os nomes curtos do JWT ("sub", "email") em vez de trocar por URLs da Microsoft.
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidIssuer = jwt.Emissor,
            ValidAudience = jwt.Publico,
            IssuerSigningKey = GeradorDeToken.Chave(jwt),
            // Só aceita o algoritmo que usamos: bloqueia o truque de mandar um token "alg: none".
            ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
            NameClaimType = JwtRegisteredClaimNames.Name,
            ClockSkew = TimeSpan.FromSeconds(30),
            // Confere a validade com o nosso relógio, para os testes poderem "pular" no tempo.
            LifetimeValidator = (antesDe, expiraEm, _, parametros) =>
            {
                var agora = relogio.GetUtcNow().UtcDateTime;
                return expiraEm is not null
                    && agora < expiraEm.Value + parametros.ClockSkew
                    && (antesDe is null || agora >= antesDe.Value - parametros.ClockSkew);
            },
        };
    }

    public void Configure(JwtBearerOptions options) => Configure(Options.DefaultName, options);
}
