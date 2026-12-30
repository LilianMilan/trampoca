using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Trampoca.Infrastructure.Persistencia;
using Trampoca.Infrastructure.Seguranca;

namespace Trampoca.Infrastructure;

public static class DependencyInjection
{
    /// <summary>Registra o banco. A connection string é lida só quando o DbContext é criado.</summary>
    public static IServiceCollection AddInfraestrutura(this IServiceCollection services)
    {
        services.AddDbContext<TrampocaDbContext>((provider, options) =>
        {
            var conexao = provider.GetRequiredService<IConfiguration>().GetConnectionString("Trampoca")
                ?? throw new InvalidOperationException("Falta a connection string 'Trampoca'.");
            options.UseNpgsql(conexao).UseSnakeCaseNamingConvention();
        });
        services.AddSingleton<HashDeSenha>();
        return services;
    }
}
