using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Trampoca.Domain.Usuarios;

namespace Trampoca.Infrastructure.Persistencia.Configuracoes;

internal sealed class UsuarioConfiguracao : IEntityTypeConfiguration<Usuario>
{
    public void Configure(EntityTypeBuilder<Usuario> usuario)
    {
        usuario.ToTable("usuarios");
        usuario.HasKey(u => u.Id);
        usuario.Property(u => u.Id).ValueGeneratedNever();
        usuario.Property(u => u.Nome).HasMaxLength(Usuario.TamanhoMaximoNome).IsRequired();
        usuario.Property(u => u.Email).HasMaxLength(Usuario.TamanhoMaximoEmail).IsRequired();
        // O banco também garante: dois cadastros ao mesmo tempo com o mesmo e-mail não passam.
        usuario.HasIndex(u => u.Email).IsUnique();
        usuario.Property(u => u.SenhaHash).IsRequired();
    }
}
