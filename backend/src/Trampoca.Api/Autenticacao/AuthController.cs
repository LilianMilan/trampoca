using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Trampoca.Domain.Usuarios;
using Trampoca.Infrastructure.Persistencia;
using Trampoca.Infrastructure.Seguranca;

namespace Trampoca.Api.Autenticacao;

/// <summary>Criar conta, entrar e saber quem está logado.</summary>
[ApiController]
[Route("api/auth")]
public sealed class AuthController(
    TrampocaDbContext banco,
    HashDeSenha hashDeSenha,
    GeradorDeToken gerador,
    TimeProvider relogio) : ControllerBase
{
    public const string PoliticaDeTentativas = "auth";

    [HttpPost("cadastro")]
    [AllowAnonymous]
    [EnableRateLimiting(PoliticaDeTentativas)]
    [ProducesResponseType<SessaoResposta>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<SessaoResposta>> Cadastrar(CadastroPedido pedido, CancellationToken ct)
    {
        var usuario = Usuario.Criar(pedido.Nome, pedido.Email, hashDeSenha.Gerar(pedido.Senha), relogio.GetUtcNow());

        if (await banco.Usuarios.AnyAsync(u => u.Email == usuario.Email, ct))
        {
            return EmailJaTemConta();
        }

        banco.Usuarios.Add(usuario);
        try
        {
            await banco.SaveChangesAsync(ct);
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            // Dois cadastros iguais ao mesmo tempo: a conferência acima passou nos dois, o banco barrou um.
            return EmailJaTemConta();
        }

        return CreatedAtAction(nameof(Eu), null, Sessao(usuario));
    }

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(PoliticaDeTentativas)]
    [ProducesResponseType<SessaoResposta>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<SessaoResposta>> Entrar(LoginPedido pedido, CancellationToken ct)
    {
        var email = pedido.Email.Trim().ToLowerInvariant();
        var usuario = await banco.Usuarios.FirstOrDefaultAsync(u => u.Email == email, ct);

        if (usuario is null)
        {
            // Gasta o mesmo tempo de quando a conta existe: assim ninguém descobre,
            // pela demora da resposta, quais e-mails têm conta.
            hashDeSenha.ConferirSemConta(pedido.Senha);
            return LoginRecusado();
        }

        var resultado = hashDeSenha.Conferir(usuario.SenhaHash, pedido.Senha);
        if (resultado == ResultadoDaSenha.Errada)
        {
            return LoginRecusado();
        }
        if (resultado == ResultadoDaSenha.CertaPrecisaRefazer)
        {
            usuario.TrocarHashDaSenha(hashDeSenha.Gerar(pedido.Senha));
            await banco.SaveChangesAsync(ct);
        }

        return Sessao(usuario);
    }

    /// <summary>A conta dona do token. O front usa para mostrar o nome e conferir se o token ainda vale.</summary>
    [HttpGet("eu")]
    [ProducesResponseType<UsuarioResposta>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UsuarioResposta>> Eu(CancellationToken ct)
    {
        var id = User.UsuarioId();
        var usuario = await banco.Usuarios.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, ct);
        return usuario is null ? Unauthorized() : UsuarioResposta.De(usuario);
    }

    private SessaoResposta Sessao(Usuario usuario)
    {
        var token = gerador.Gerar(usuario);
        return new SessaoResposta(token.Token, token.ExpiraEm, UsuarioResposta.De(usuario));
    }

    private ObjectResult EmailJaTemConta() =>
        Problem(statusCode: StatusCodes.Status409Conflict, title: "Esse e-mail já tem conta.");

    // A mesma mensagem para e-mail sem conta e senha errada: não conta qual dos dois errou.
    private ObjectResult LoginRecusado() =>
        Problem(statusCode: StatusCodes.Status401Unauthorized, title: "E-mail ou senha incorretos.");
}
