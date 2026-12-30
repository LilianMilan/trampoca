using System.ComponentModel.DataAnnotations;
using Trampoca.Domain.Vagas;

namespace Trampoca.Api.Vagas;

// Contratos da API: o formato do JSON que entra e sai. Ficam separados da entidade Vaga
// para o banco poder mudar sem quebrar o front, e para o front não conseguir mandar campos
// que não deve (como a etapa de uma vaga nova).

public sealed record EventoResposta(string Titulo, DateTimeOffset Data);

public sealed record VagaResposta(
    Guid Id,
    string Empresa,
    string Cargo,
    Etapa Etapa,
    int Encaixe,
    DateTimeOffset AnalisadaEm,
    int Posicao,
    IReadOnlyList<EventoResposta> LinhaDoTempo)
{
    public static VagaResposta De(Vaga v) => new(
        v.Id,
        v.Empresa,
        v.Cargo,
        v.Etapa,
        v.Encaixe,
        v.AnalisadaEm,
        v.Posicao,
        [.. v.LinhaDoTempo.Select(e => new EventoResposta(e.Titulo, e.Data))]);
}

public sealed record CriarVagaPedido(
    [Required(ErrorMessage = "Diz o nome da empresa.")]
    [MaxLength(Vaga.TamanhoMaximoTexto)]
    string Empresa,
    [Required(ErrorMessage = "Diz o nome da vaga.")]
    [MaxLength(Vaga.TamanhoMaximoTexto)]
    string Cargo,
    [Range(0, 100, ErrorMessage = "O encaixe vai de 0 a 100.")]
    int Encaixe);

/// <param name="Etapa">Para onde a vaga vai.</param>
/// <param name="AntesDe">Id da vaga que fica logo depois. Sem ele, a vaga vai para o fim da coluna.</param>
public sealed record MoverVagaPedido(
    [Required(ErrorMessage = "Diz para qual etapa a vaga vai.")]
    Etapa? Etapa,
    Guid? AntesDe);
