using Microsoft.EntityFrameworkCore;
using Trampoca.Domain.Vagas;

namespace Trampoca.Infrastructure.Persistencia;

public sealed class TrampocaDbContext(DbContextOptions<TrampocaDbContext> options) : DbContext(options)
{
    public DbSet<Vaga> Vagas => Set<Vaga>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(TrampocaDbContext).Assembly);
}
