using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Trampoca.Domain;

namespace Trampoca.Api.Erros;

/// <summary>Regra de negócio quebrada vira 400 com a mensagem, no formato ProblemDetails.</summary>
internal sealed class DominioExceptionHandler(IProblemDetailsService problemDetails) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext contexto, Exception erro, CancellationToken ct)
    {
        if (erro is not DominioException)
        {
            return false;
        }

        contexto.Response.StatusCode = StatusCodes.Status400BadRequest;
        return await problemDetails.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = contexto,
            Exception = erro,
            ProblemDetails = new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = erro.Message,
            },
        });
    }
}
