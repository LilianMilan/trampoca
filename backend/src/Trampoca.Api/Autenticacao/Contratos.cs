using System.ComponentModel.DataAnnotations;
using Trampoca.Domain.Usuarios;

namespace Trampoca.Api.Autenticacao;

public sealed record CadastroPedido(
    [Required(ErrorMessage = "Diz o seu nome.")]
    [MaxLength(Usuario.TamanhoMaximoNome, ErrorMessage = "O nome pode ter até 80 letras.")]
    string Nome,
    [Required(ErrorMessage = "Falta o e-mail.")]
    [MaxLength(Usuario.TamanhoMaximoEmail)]
    [EmailAddress(ErrorMessage = "Esse e-mail parece incompleto.")]
    string Email,
    [Required(ErrorMessage = "Falta a senha.")]
    [MinLength(CadastroPedido.TamanhoMinimoSenha, ErrorMessage = "A senha precisa de pelo menos 8 caracteres.")]
    // Teto para ninguém mandar um texto enorme só para a API gastar tempo fazendo hash.
    [MaxLength(128, ErrorMessage = "A senha pode ter até 128 caracteres.")]
    string Senha)
{
    public const int TamanhoMinimoSenha = 8;
}

public sealed record LoginPedido(
    [Required(ErrorMessage = "Falta o e-mail.")]
    [MaxLength(Usuario.TamanhoMaximoEmail)]
    string Email,
    [Required(ErrorMessage = "Falta a senha.")]
    [MaxLength(128)]
    string Senha);

public sealed record UsuarioResposta(Guid Id, string Nome, string Email)
{
    public static UsuarioResposta De(Usuario u) => new(u.Id, u.Nome, u.Email);
}

/// <summary>O que o front guarda depois de entrar: o token e quando ele vence.</summary>
public sealed record SessaoResposta(string Token, DateTimeOffset ExpiraEm, UsuarioResposta Usuario);
