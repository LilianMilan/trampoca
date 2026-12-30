using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Trampoca.Domain.Usuarios;
using Trampoca.Domain.Vagas;

namespace Trampoca.Infrastructure.Persistencia.Configuracoes;

/// <summary>Como a <see cref="Vaga"/> vira tabela. O domínio não sabe nada de banco.</summary>
internal sealed class VagaConfiguracao : IEntityTypeConfiguration<Vaga>
{
    public void Configure(EntityTypeBuilder<Vaga> vaga)
    {
        vaga.ToTable("vagas");
        vaga.HasKey(v => v.Id);
        // O id nasce no domínio (Guid v7), não no banco.
        vaga.Property(v => v.Id).ValueGeneratedNever();

        vaga.Property(v => v.Empresa).HasMaxLength(Vaga.TamanhoMaximoTexto).IsRequired();
        vaga.Property(v => v.Cargo).HasMaxLength(Vaga.TamanhoMaximoTexto).IsRequired();
        // Guarda "Entrevista" em vez de 3: dá para ler o banco e reordenar o enum sem estragar dados.
        vaga.Property(v => v.Etapa).HasConversion<string>().HasMaxLength(20);

        // Apagar a conta apaga as vagas dela.
        vaga.HasOne<Usuario>().WithMany().HasForeignKey(v => v.UsuarioId).OnDelete(DeleteBehavior.Cascade);
        // Toda consulta começa pela dona: "as vagas da Ana, na coluna X, em ordem".
        vaga.HasIndex(v => new { v.UsuarioId, v.Etapa, v.Posicao });

        // A linha do tempo fica numa coluna jsonb da própria vaga: sempre lida junto com ela.
        vaga.OwnsMany(v => v.LinhaDoTempo, evento => evento.ToJson());
        vaga.Navigation(v => v.LinhaDoTempo).UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
