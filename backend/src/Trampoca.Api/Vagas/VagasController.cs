using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Trampoca.Domain.Vagas;
using Trampoca.Infrastructure.Persistencia;

namespace Trampoca.Api.Vagas;

/// <summary>As vagas do quadro.</summary>
[ApiController]
[Route("api/vagas")]
public sealed class VagasController(TrampocaDbContext banco, TimeProvider relogio) : ControllerBase
{
    /// <summary>Todas as vagas, na ordem do quadro: por etapa e, dentro dela, por posição.</summary>
    [HttpGet]
    public async Task<IReadOnlyList<VagaResposta>> Listar(CancellationToken ct)
    {
        var vagas = await banco.Vagas.AsNoTracking().ToListAsync(ct);
        // A ordenação é feita aqui, e não no banco: lá a etapa é texto e ficaria em ordem
        // alfabética ("Candidatei" antes de "QueroAplicar"). Aqui vale a ordem do enum.
        return [.. vagas.OrderBy(v => v.Etapa).ThenBy(v => v.Posicao).Select(VagaResposta.De)];
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType<VagaResposta>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<VagaResposta>> Buscar(Guid id, CancellationToken ct)
    {
        var vaga = await banco.Vagas.AsNoTracking().FirstOrDefaultAsync(v => v.Id == id, ct);
        return vaga is null ? NaoEncontrada() : VagaResposta.De(vaga);
    }

    /// <summary>Cria a vaga em "Quero aplicar", no fim da coluna.</summary>
    [HttpPost]
    [ProducesResponseType<VagaResposta>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<VagaResposta>> Criar(CriarVagaPedido pedido, CancellationToken ct)
    {
        var coluna = await banco.Vagas.Where(v => v.Etapa == Etapa.QueroAplicar).ToListAsync(ct);
        var vaga = Vaga.Criar(
            pedido.Empresa,
            pedido.Cargo,
            pedido.Encaixe,
            Quadro.ProximaPosicao(coluna),
            relogio.GetUtcNow());

        banco.Vagas.Add(vaga);
        await banco.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(Buscar), new { id = vaga.Id }, VagaResposta.De(vaga));
    }

    /// <summary>Muda a vaga de etapa e/ou de posição (o arrastar e soltar do quadro).</summary>
    [HttpPatch("{id:guid}/etapa")]
    [ProducesResponseType<VagaResposta>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<VagaResposta>> Mover(Guid id, MoverVagaPedido pedido, CancellationToken ct)
    {
        var vaga = await banco.Vagas.FirstOrDefaultAsync(v => v.Id == id, ct);
        if (vaga is null)
        {
            return NaoEncontrada();
        }

        var destino = pedido.Etapa!.Value;
        var coluna = await banco.Vagas.Where(v => v.Etapa == destino).ToListAsync(ct);
        Quadro.Mover(vaga, destino, pedido.AntesDe, coluna, relogio.GetUtcNow());

        await banco.SaveChangesAsync(ct);
        return VagaResposta.De(vaga);
    }

    private ObjectResult NaoEncontrada() =>
        Problem(statusCode: StatusCodes.Status404NotFound, title: "Vaga não encontrada.");
}
