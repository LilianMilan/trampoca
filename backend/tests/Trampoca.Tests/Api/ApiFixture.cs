using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Time.Testing;
using Testcontainers.PostgreSql;
using Trampoca.Api.Autenticacao;
using Trampoca.Infrastructure.Persistencia;

namespace Trampoca.Tests.Api;

/// <summary>
/// Sobe a API de verdade em memória, ligada a um PostgreSQL 18 num contêiner (Testcontainers).
/// É criada uma vez por classe de teste; cada teste começa com o banco vazio.
/// </summary>
public sealed class ApiFixture : WebApplicationFactory<Program>, IAsyncLifetime
{
    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.KebabCaseLower) },
    };

    public const string Senha = "senha-de-teste-123";

    private readonly PostgreSqlContainer _banco = new PostgreSqlBuilder("postgres:18-alpine").Build();

    /// <summary>Relógio parado, para o teste não depender da hora em que roda.</summary>
    public FakeTimeProvider Relogio { get; } = new(new DateTimeOffset(2027, 1, 4, 12, 0, 0, TimeSpan.Zero));

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        // Nos testes, só avisos e erros no log; o resto é barulho.
        builder.UseSetting("Logging:LogLevel:Default", "Warning");
        builder.UseSetting("ConnectionStrings:Trampoca", _banco.GetConnectionString());
        // Uma chave nova a cada execução: nenhum segredo de verdade nos testes.
        builder.UseSetting("Jwt:Chave", Convert.ToBase64String(RandomNumberGenerator.GetBytes(48)));
        // Os testes fazem muitos logins seguidos; o limite tem um teste só dele.
        builder.UseSetting("Autenticacao:TentativasPorMinuto", "10000");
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
            .Database.ExecuteSqlRawAsync("TRUNCATE vagas, usuarios");
    }

    /// <summary>Cria a conta e devolve um cliente que já manda o token em todo pedido.</summary>
    public async Task<(HttpClient Http, SessaoResposta Sessao)> ClienteLogadoAsync(string email, CancellationToken ct)
    {
        var http = CreateClient();
        var resposta = await http.PostAsJsonAsync(
            "/api/auth/cadastro", new { nome = "Pessoa de teste", email, senha = Senha }, Json, ct);
        resposta.EnsureSuccessStatusCode();
        var sessao = (await resposta.Content.ReadFromJsonAsync<SessaoResposta>(Json, ct))!;
        http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", sessao.Token);
        return (http, sessao);
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        await _banco.DisposeAsync();
    }
}
