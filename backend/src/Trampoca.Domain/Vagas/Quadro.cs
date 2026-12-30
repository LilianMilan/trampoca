namespace Trampoca.Domain.Vagas;

/// <summary>Regras da ordem dos cartões nas colunas. Funções puras: fáceis de testar.</summary>
public static class Quadro
{
    /// <summary>Posição para uma vaga nova no fim da coluna.</summary>
    public static int ProximaPosicao(IEnumerable<Vaga> vagasDaEtapa) =>
        vagasDaEtapa.Select(v => v.Posicao).DefaultIfEmpty(-1).Max() + 1;

    /// <summary>
    /// Leva a vaga para a etapa, logo antes da vaga <paramref name="antesDe"/>.
    /// Sem ela (ou se ela não estiver na coluna), a vaga vai para o fim.
    /// Renumera a coluna de destino: 0, 1, 2...
    /// </summary>
    public static void Mover(
        Vaga vaga,
        Etapa destino,
        Guid? antesDe,
        IEnumerable<Vaga> vagasDoDestino,
        DateTimeOffset agora)
    {
        var coluna = vagasDoDestino
            .Where(v => v.Id != vaga.Id && v.Etapa == destino)
            .OrderBy(v => v.Posicao)
            .ToList();

        var indice = antesDe is null ? -1 : coluna.FindIndex(v => v.Id == antesDe);
        if (indice == -1)
        {
            indice = coluna.Count;
        }

        coluna.Insert(indice, vaga);
        for (var i = 0; i < coluna.Count; i++)
        {
            if (coluna[i] == vaga)
            {
                vaga.IrPara(destino, i, agora);
            }
            else
            {
                coluna[i].MudarPosicao(i);
            }
        }
    }
}
