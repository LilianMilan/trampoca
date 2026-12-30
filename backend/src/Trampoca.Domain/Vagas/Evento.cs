namespace Trampoca.Domain.Vagas;

/// <summary>Algo que já aconteceu no processo, para a linha do tempo.</summary>
public sealed record Evento(string Titulo, DateTimeOffset Data);
