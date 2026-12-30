# Imagem da API em duas fases: compila com o SDK e roda só com o runtime (imagem menor e mais segura).

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Primeiro só os arquivos de projeto: o "restore" fica em cache enquanto os pacotes não mudam.
COPY global.json Directory.Build.props Directory.Packages.props ./
COPY src/Trampoca.Domain/Trampoca.Domain.csproj src/Trampoca.Domain/
COPY src/Trampoca.Infrastructure/Trampoca.Infrastructure.csproj src/Trampoca.Infrastructure/
COPY src/Trampoca.Api/Trampoca.Api.csproj src/Trampoca.Api/
RUN dotnet restore src/Trampoca.Api/Trampoca.Api.csproj

COPY src/ src/
RUN dotnet publish src/Trampoca.Api/Trampoca.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
# Roda sem ser root (usuário que a imagem oficial já traz).
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Trampoca.Api.dll"]
