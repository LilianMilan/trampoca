using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.OpenApi;
using Scalar.AspNetCore;
using Trampoca.Api.Autenticacao;
using Trampoca.Api.Erros;
using Trampoca.Infrastructure;
using Trampoca.Infrastructure.Persistencia;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddControllers()
    // Etapas no JSON iguais às do front: "quero-aplicar", "em-conversa"...
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(
        new JsonStringEnumConverter(JsonNamingPolicy.KebabCaseLower)));
builder.Services.AddOpenApi(o => o.AddDocumentTransformer((documento, _, _) =>
{
    // Mostra no /scalar onde colar o token para testar as rotas protegidas.
    documento.Components ??= new OpenApiComponents();
    documento.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
    documento.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description = "O token que /api/auth/login ou /api/auth/cadastro devolve.",
    };
    documento.Security = [new OpenApiSecurityRequirement { [new OpenApiSecuritySchemeReference("Bearer", documento)] = [] }];
    return Task.CompletedTask;
}));
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<DominioExceptionHandler>();
// O relógio vem por injeção: nos testes, trocamos por um relógio parado (como o AGORA do front).
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddInfraestrutura();

// Login com JWT. A configuração falha logo ao subir se faltar a chave (ValidateOnStart).
builder.Services.AddOptions<JwtOpcoes>()
    .BindConfiguration(JwtOpcoes.Secao)
    .ValidateDataAnnotations()
    .ValidateOnStart();
builder.Services.AddSingleton<GeradorDeToken>();
builder.Services.AddSingleton<IConfigureOptions<JwtBearerOptions>, ConfiguracaoDoJwt>();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer();
builder.Services.AddAuthorization(o =>
    // Fechado por padrão: toda rota pede login, a não ser que diga [AllowAnonymous].
    o.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());

// Limite de tentativas no login e no cadastro, por IP, para atrapalhar quem tenta adivinhar senhas.
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddPolicy(AuthController.PoliticaDeTentativas, contexto =>
    {
        var limite = contexto.RequestServices.GetRequiredService<IConfiguration>()
            .GetValue("Autenticacao:TentativasPorMinuto", 10);
        return RateLimitPartition.GetFixedWindowLimiter(
            contexto.Connection.RemoteIpAddress?.ToString() ?? "sem-ip",
            _ => new FixedWindowRateLimiterOptions { PermitLimit = limite, Window = TimeSpan.FromMinutes(1) });
    });
});

builder.Services.AddHealthChecks().AddDbContextCheck<TrampocaDbContext>("banco");

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
    // Documentação navegável da API em /scalar.
    app.MapScalarApiReference().AllowAnonymous();
}

// No computador e no Docker Compose, cria/atualiza as tabelas ao subir.
if (app.Configuration.GetValue<bool>("Banco:MigrarAoIniciar"))
{
    await using var escopo = app.Services.CreateAsyncScope();
    await escopo.ServiceProvider.GetRequiredService<TrampocaDbContext>().Database.MigrateAsync();
}

app.MapControllers();
app.MapHealthChecks("/health").AllowAnonymous();

await app.RunAsync();

// Deixa os testes de integração (WebApplicationFactory) enxergarem o Program.
public partial class Program;
