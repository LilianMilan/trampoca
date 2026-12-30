using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Buffers.Text;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Trampoca.Api.Autenticacao;
using Trampoca.Infrastructure.Persistencia;

namespace Trampoca.Tests.Api;

public class AuthApiTests(ApiFixture api) : IClassFixture<ApiFixture>, IAsyncLifetime
{
    private readonly HttpClient _http = api.CreateClient();
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => await api.LimparBancoAsync();

    public ValueTask DisposeAsync()
    {
        _http.Dispose();
        return ValueTask.CompletedTask;
    }

    private Task<HttpResponseMessage> CadastrarAsync(string email, string senha = ApiFixture.Senha) =>
        _http.PostAsJsonAsync("/api/auth/cadastro", new { nome = "Ana Souza", email, senha }, ApiFixture.Json, Ct);

    private Task<HttpResponseMessage> EntrarAsync(string email, string senha, HttpClient? http = null) =>
        (http ?? _http).PostAsJsonAsync("/api/auth/login", new { email, senha }, ApiFixture.Json, Ct);

    private async Task<HttpResponseMessage> EuAsync(string token)
    {
        using var pedido = new HttpRequestMessage(HttpMethod.Get, "/api/auth/eu");
        pedido.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return await _http.SendAsync(pedido, Ct);
    }

    private static async Task<string?> TituloAsync(HttpResponseMessage resposta) =>
        (await resposta.Content.ReadFromJsonAsync<ProblemDetails>(Ct))?.Title;

    [Fact]
    public async Task Cadastro_devolve_um_token_que_abre_a_conta()
    {
        var resposta = await CadastrarAsync("Ana@Email.com");

        Assert.Equal(HttpStatusCode.Created, resposta.StatusCode);
        var sessao = (await resposta.Content.ReadFromJsonAsync<SessaoResposta>(ApiFixture.Json, Ct))!;
        Assert.Equal("ana@email.com", sessao.Usuario.Email);
        Assert.Equal(api.Relogio.GetUtcNow().AddMinutes(480), sessao.ExpiraEm);

        var eu = await EuAsync(sessao.Token);
        Assert.Equal(HttpStatusCode.OK, eu.StatusCode);
        Assert.Equal(sessao.Usuario, await eu.Content.ReadFromJsonAsync<UsuarioResposta>(ApiFixture.Json, Ct));
    }

    [Fact]
    public async Task Email_repetido_com_outras_maiusculas_devolve_409()
    {
        await CadastrarAsync("ana@email.com");

        var resposta = await CadastrarAsync(" ANA@email.com");

        Assert.Equal(HttpStatusCode.Conflict, resposta.StatusCode);
        Assert.Equal("Esse e-mail já tem conta.", await TituloAsync(resposta));
    }

    [Fact]
    public async Task Senha_curta_devolve_400_com_a_mensagem()
    {
        var resposta = await CadastrarAsync("ana@email.com", "1234567");

        Assert.Equal(HttpStatusCode.BadRequest, resposta.StatusCode);
        var problema = await resposta.Content.ReadFromJsonAsync<ValidationProblemDetails>(Ct);
        Assert.Contains("A senha precisa de pelo menos 8 caracteres.", problema!.Errors.SelectMany(e => e.Value));
    }

    [Fact]
    public async Task A_senha_fica_guardada_so_como_hash()
    {
        await CadastrarAsync("ana@email.com");

        await using var escopo = api.Services.CreateAsyncScope();
        var banco = escopo.ServiceProvider.GetRequiredService<TrampocaDbContext>();
        var hash = (await banco.Usuarios.SingleAsync(Ct)).SenhaHash;

        Assert.DoesNotContain(ApiFixture.Senha, hash);
        // Formato do PasswordHasher (v3): base64 que começa pelo byte 0x01.
        Assert.Equal(0x01, Convert.FromBase64String(hash)[0]);
    }

    [Fact]
    public async Task Login_com_a_senha_certa_devolve_token()
    {
        await CadastrarAsync("ana@email.com");

        var resposta = await EntrarAsync(" Ana@Email.com ", ApiFixture.Senha);

        Assert.Equal(HttpStatusCode.OK, resposta.StatusCode);
        var sessao = (await resposta.Content.ReadFromJsonAsync<SessaoResposta>(ApiFixture.Json, Ct))!;
        Assert.Equal(HttpStatusCode.OK, (await EuAsync(sessao.Token)).StatusCode);
    }

    [Fact]
    public async Task Senha_errada_e_email_sem_conta_recebem_a_mesma_resposta()
    {
        await CadastrarAsync("ana@email.com");

        var senhaErrada = await EntrarAsync("ana@email.com", "outra-senha-qualquer");
        var semConta = await EntrarAsync("ninguem@email.com", ApiFixture.Senha);

        Assert.Equal(HttpStatusCode.Unauthorized, senhaErrada.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, semConta.StatusCode);
        Assert.Equal("E-mail ou senha incorretos.", await TituloAsync(senhaErrada));
        Assert.Equal("E-mail ou senha incorretos.", await TituloAsync(semConta));
    }

    [Fact]
    public async Task Token_alterado_para_se_passar_por_outra_conta_e_recusado()
    {
        var (ana, sessaoDaAna) = await api.ClienteLogadoAsync("ana@email.com", Ct);
        ana.Dispose();
        var (bia, sessaoDaBia) = await api.ClienteLogadoAsync("bia@email.com", Ct);
        bia.Dispose();

        // Troca o "sub" do token da Bia pelo id da Ana, sem mexer na assinatura.
        var partes = sessaoDaBia.Token.Split('.');
        var conteudo = Encoding.UTF8.GetString(Base64Url.DecodeFromChars(partes[1]))
            .Replace(sessaoDaBia.Usuario.Id.ToString(), sessaoDaAna.Usuario.Id.ToString());
        var falsificado = $"{partes[0]}.{Base64Url.EncodeToString(Encoding.UTF8.GetBytes(conteudo))}.{partes[2]}";

        Assert.Equal(HttpStatusCode.Unauthorized, (await EuAsync(falsificado)).StatusCode);
    }

    [Fact]
    public async Task Token_sem_assinatura_e_recusado()
    {
        var (http, sessao) = await api.ClienteLogadoAsync("ana@email.com", Ct);
        http.Dispose();

        // O truque do "alg: none": um token que diz que não precisa de assinatura.
        var cabecalho = Base64Url.EncodeToString("""{"alg":"none","typ":"JWT"}"""u8);
        var semAssinatura = $"{cabecalho}.{sessao.Token.Split('.')[1]}.";

        Assert.Equal(HttpStatusCode.Unauthorized, (await EuAsync(semAssinatura)).StatusCode);
    }

    [Fact]
    public async Task Token_vencido_e_recusado()
    {
        var (http, sessao) = await api.ClienteLogadoAsync("ana@email.com", Ct);
        http.Dispose();

        api.Relogio.Advance(TimeSpan.FromMinutes(480) + TimeSpan.FromMinutes(1));

        Assert.Equal(HttpStatusCode.Unauthorized, (await EuAsync(sessao.Token)).StatusCode);
    }

    [Fact]
    public async Task Muitas_tentativas_seguidas_devolvem_429()
    {
        // Uma API à parte, com limite de 3 tentativas por minuto.
        await using var comLimite = api.WithWebHostBuilder(b => b.UseSetting("Autenticacao:TentativasPorMinuto", "3"));
        using var http = comLimite.CreateClient();

        for (var i = 0; i < 3; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, (await EntrarAsync("ana@email.com", "chute-" + i, http)).StatusCode);
        }

        var quarta = await EntrarAsync("ana@email.com", "chute-3", http);
        Assert.Equal(HttpStatusCode.TooManyRequests, quarta.StatusCode);
    }
}
