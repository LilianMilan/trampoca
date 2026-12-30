using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Trampoca.Api.Autenticacao;

public static class UsuarioAtual
{
    /// <summary>O id da conta que fez o pedido, tirado do token já conferido.</summary>
    public static Guid UsuarioId(this ClaimsPrincipal usuario) =>
        Guid.TryParse(usuario.FindFirstValue(JwtRegisteredClaimNames.Sub), out var id)
            ? id
            : throw new InvalidOperationException("Pedido sem conta. A rota esqueceu o [Authorize]?");
}
