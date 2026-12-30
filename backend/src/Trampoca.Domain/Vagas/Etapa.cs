namespace Trampoca.Domain.Vagas;

/// <summary>As colunas do quadro, na mesma ordem do front-end.</summary>
public enum Etapa
{
    QueroAplicar,
    Candidatei,
    EmConversa,
    Entrevista,
    Proposta,
    Encerrada,
}

public static class EtapaExtensions
{
    /// <summary>O que entra na linha do tempo quando a vaga chega na etapa.</summary>
    public static string TituloDoEvento(this Etapa etapa) => etapa switch
    {
        Etapa.QueroAplicar => "Voltou para Quero aplicar",
        Etapa.Candidatei => "Candidatura enviada",
        Etapa.EmConversa => "Começou a conversa com a empresa",
        Etapa.Entrevista => "Foi para entrevista",
        Etapa.Proposta => "Recebeu proposta",
        Etapa.Encerrada => "Processo encerrado",
        _ => throw new ArgumentOutOfRangeException(nameof(etapa), etapa, null),
    };
}
