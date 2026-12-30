using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Time.Testing;
using Testcontainers.PostgreSql;
using Trampoca.Infrastructure.Persistencia;

namespace Trampoca.Tests.Api;

/// <summary>
/// Sobe a API de verdade em memória, ligada a um PostgreSQL 18 num contêiner (Testcontainers).
/// É criada uma vez por classe de teste; cada teste começa com o banco vazio.
/// </summary>
public sealed class ApiFixture : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _banco = new PostgreSqlBuilder("postgres:18-alpine").Build();

    /// <summary>Relógio parado, para o teste não depender da hora em que roda.</summary>
    public FakeTimeProvider Relogio { get; } = new(new DateTimeOffset(2027, 1, 4, 12, 0, 0, TimeSpan.Zero));

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        // Nos testes, só avisos e erros no log; o resto é barulho.
        builder.UseSetting("Logging:LogLevel:Default", "Warning");
        builder.UseSetting("ConnectionStrings:Trampoca", _banco.GetConnectionString());
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<TimeProvider>();
            services.AddSingleton<TimeProvider>(Relogio);
        });
    }

    public async ValueTask InitializeAsync()
    {
        await _banco.StartAsync();
        await using var escopo = Services.CreateAsyncScope();
        await escopo.ServiceProvider.GetRequiredService<TrampocaDbContext>().Database.MigrateAsync();
    }

    public async Task LimparBancoAsync()
    {
        await using var escopo = Services.CreateAsyncScope();
        await escopo.ServiceProvider.GetRequiredService<TrampocaDbContext>()
            .Database.ExecuteSqlRawAsync("TRUNCATE vagas");
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        await _banco.DisposeAsync();
    }
}
