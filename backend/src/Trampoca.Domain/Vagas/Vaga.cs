namespace Trampoca.Domain.Vagas;

/// <summary>
/// Uma vaga no quadro. Os dados só mudam pelos métodos, que garantem as regras:
/// ninguém de fora consegue, por exemplo, mudar a etapa sem registrar na linha do tempo.
/// </summary>
public sealed class Vaga
{
    public const int TamanhoMaximoTexto = 120;

    private readonly List<Evento> _linhaDoTempo = [];

    public Guid Id { get; private set; }

    /// <summary>A conta dona da vaga. Nenhuma outra conta vê nem mexe nela.</summary>
    public Guid UsuarioId { get; private set; }

    public string Empresa { get; private set; } = "";
    public string Cargo { get; private set; } = "";
    public Etapa Etapa { get; private set; }

    /// <summary>% de encaixe com o perfil, de 0 a 100.</summary>
    public int Encaixe { get; private set; }

    public DateTimeOffset AnalisadaEm { get; private set; }

    /// <summary>Ordem dentro da coluna: menor fica em cima.</summary>
    public int Posicao { get; private set; }

    public IReadOnlyList<Evento> LinhaDoTempo => _linhaDoTempo;

    // Usado pelo EF Core para montar a vaga a partir do banco.
    private Vaga() { }

    /// <summary>Vaga nova sempre começa em "Quero aplicar", no fim da coluna.</summary>
    public static Vaga Criar(
        Guid usuarioId,
        string empresa,
        string cargo,
        int encaixe,
        int posicao,
        DateTimeOffset agora)
    {
        if (usuarioId == Guid.Empty)
        {
            throw new DominioException("A vaga precisa estar ligada a uma conta.");
        }

        if (encaixe is < 0 or > 100)
        {
            throw new DominioException("O encaixe vai de 0 a 100.");
        }

        var vaga = new Vaga
        {
            // Guid v7 começa pela data: único, difícil de adivinhar e bom para índice no banco.
            Id = Guid.CreateVersion7(agora),
            UsuarioId = usuarioId,
            Empresa = Texto(empresa, "empresa"),
            Cargo = Texto(cargo, "vaga"),
            Etapa = Etapa.QueroAplicar,
            Encaixe = encaixe,
            AnalisadaEm = agora,
            Posicao = posicao,
        };
        vaga._linhaDoTempo.Add(new Evento("Vaga analisada", agora));
        return vaga;
    }

    /// <summary>Só o <see cref="Quadro"/> muda etapa e posição, porque mexe na coluna inteira.</summary>
    internal void IrPara(Etapa etapa, int posicao, DateTimeOffset agora)
    {
        if (etapa != Etapa)
        {
            Etapa = etapa;
            _linhaDoTempo.Add(new Evento(etapa.TituloDoEvento(), agora));
        }
        Posicao = posicao;
    }

    internal void MudarPosicao(int posicao) => Posicao = posicao;

    private static string Texto(string valor, string campo)
    {
        var limpo = valor?.Trim() ?? "";
        if (limpo.Length == 0)
        {
            throw new DominioException($"Diz o nome da {campo}.");
        }
        if (limpo.Length > TamanhoMaximoTexto)
        {
            throw new DominioException($"O nome da {campo} pode ter até {TamanhoMaximoTexto} letras.");
        }
        return limpo;
    }
}
