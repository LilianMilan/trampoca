namespace Trampoca.Domain;

/// <summary>
/// Uma regra de negócio foi quebrada (ex.: encaixe acima de 100%).
/// A API transforma isso numa resposta 400 com a mensagem.
/// </summary>
public sealed class DominioException(string mensagem) : Exception(mensagem);
