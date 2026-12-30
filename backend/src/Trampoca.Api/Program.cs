using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using Trampoca.Api.Erros;
using Trampoca.Infrastructure;
using Trampoca.Infrastructure.Persistencia;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddControllers()
    // Etapas no JSON iguais às do front: "quero-aplicar", "em-conversa"...
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(
        new JsonStringEnumConverter(JsonNamingPolicy.KebabCaseLower)));
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<DominioExceptionHandler>();
// O relógio vem por injeção: nos testes, trocamos por um relógio parado (como o AGORA do front).
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddInfraestrutura();
builder.Services.AddHealthChecks().AddDbContextCheck<TrampocaDbContext>("banco");

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    // Documentação navegável da API em /scalar.
    app.MapScalarApiReference();
}

// No computador e no Docker Compose, cria/atualiza as tabelas ao subir.
if (app.Configuration.GetValue<bool>("Banco:MigrarAoIniciar"))
{
    await using var escopo = app.Services.CreateAsyncScope();
    await escopo.ServiceProvider.GetRequiredService<TrampocaDbContext>().Database.MigrateAsync();
}

app.MapControllers();
app.MapHealthChecks("/health");

await app.RunAsync();

// Deixa os testes de integração (WebApplicationFactory) enxergarem o Program.
public partial class Program;
