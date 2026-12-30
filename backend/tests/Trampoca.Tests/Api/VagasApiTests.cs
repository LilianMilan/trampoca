using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Trampoca.Api.Vagas;
using Trampoca.Domain.Vagas;

namespace Trampoca.Tests.Api;

public class VagasApiTests(ApiFixture api) : IClassFixture<ApiFixture>, IAsyncLifetime
{
    private static readonly JsonSerializerOptions Json = ApiFixture.Json;

    private HttpClient _http = null!;
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await api.LimparBancoAsync();
        (_http, _) = await api.ClienteLogadoAsync("ana@email.com", Ct);
    }

    public ValueTask DisposeAsync()
    {
        _http.Dispose();
        return ValueTask.CompletedTask;
    }

    private async Task<VagaResposta> CriarAsync(string empresa, int encaixe = 70)
    {
        var resposta = await _http.PostAsJsonAsync(
            "/api/vagas", new { empresa, cargo = "Dev Angular", encaixe }, Json, Ct);
        resposta.EnsureSuccessStatusCode();
        return (await resposta.Content.ReadFromJsonAsync<VagaResposta>(Json, Ct))!;
    }

    private async Task<HttpResponseMessage> MoverAsync(Guid id, object corpo) =>
        await _http.PatchAsJsonAsync($"/api/vagas/{id}/etapa", corpo, Json, Ct);

    private async Task<List<VagaResposta>> ListarAsync() =>
        (await _http.GetFromJsonAsync<List<VagaResposta>>("/api/vagas", Json, Ct))!;

    [Fact]
    public async Task Criar_devolve_201_com_a_vaga_em_quero_aplicar()
    {
        var resposta = await _http.PostAsJsonAsync(
            "/api/vagas", new { empresa = "Agro Jatobá", cargo = "Dev Angular Pleno", encaixe = 69 }, Json, Ct);

        Assert.Equal(HttpStatusCode.Created, resposta.StatusCode);
        var corpo = await resposta.Content.ReadAsStringAsync(Ct);
        Assert.Contains("\"etapa\":\"quero-aplicar\"", corpo);

        var vaga = JsonSerializer.Deserialize<VagaResposta>(corpo, Json)!;
        Assert.Equal($"/api/vagas/{vaga.Id}", resposta.Headers.Location?.AbsolutePath);
        Assert.Equal([new EventoResposta("Vaga analisada", api.Relogio.GetUtcNow())], vaga.LinhaDoTempo);
    }

    [Theory]
    [InlineData("", 50, "Diz o nome da empresa.")]
    [InlineData("Caju", 150, "O encaixe vai de 0 a 100.")]
    public async Task Criar_com_dados_invalidos_devolve_400_com_a_mensagem(string empresa, int encaixe, string mensagem)
    {
        var resposta = await _http.PostAsJsonAsync(
            "/api/vagas", new { empresa, cargo = "Dev", encaixe }, Json, Ct);

        Assert.Equal(HttpStatusCode.BadRequest, resposta.StatusCode);
        Assert.Equal("application/problem+json", resposta.Content.Headers.ContentType?.MediaType);
        var problema = await resposta.Content.ReadFromJsonAsync<ValidationProblemDetails>(Ct);
        Assert.Contains(mensagem, problema!.Errors.SelectMany(e => e.Value));
    }

    [Fact]
    public async Task Buscar_vaga_que_nao_existe_devolve_404()
    {
        var resposta = await _http.GetAsync($"/api/vagas/{Guid.NewGuid()}", Ct);

        Assert.Equal(HttpStatusCode.NotFound, resposta.StatusCode);
        Assert.Equal("application/problem+json", resposta.Content.Headers.ContentType?.MediaType);
        var problema = await resposta.Content.ReadFromJsonAsync<ProblemDetails>(Ct);
        Assert.Equal("Vaga não encontrada.", problema!.Title);
    }

    [Fact]
    public async Task Mover_registra_na_linha_do_tempo_e_fica_salvo()
    {
        var vaga = await CriarAsync("Fintech Arara");
        api.Relogio.Advance(TimeSpan.FromHours(2));

        var resposta = await MoverAsync(vaga.Id, new { etapa = Etapa.Candidatei });
        Assert.Equal(HttpStatusCode.OK, resposta.StatusCode);

        var salva = await _http.GetFromJsonAsync<VagaResposta>($"/api/vagas/{vaga.Id}", Json, Ct);
        Assert.Equal(Etapa.Candidatei, salva!.Etapa);
        Assert.Equal(
            ["Vaga analisada", "Candidatura enviada"],
            salva.LinhaDoTempo.Select(e => e.Titulo));
        Assert.Equal(api.Relogio.GetUtcNow(), salva.LinhaDoTempo[^1].Data);
    }

    [Fact]
    public async Task Mover_antes_de_outra_vaga_muda_a_ordem_da_coluna()
    {
        var jatoba = await CriarAsync("Jatobá");
        await CriarAsync("Caju");
        var inga = await CriarAsync("Ingá");

        await MoverAsync(inga.Id, new { etapa = Etapa.QueroAplicar, antesDe = jatoba.Id });

        Assert.Equal(["Ingá", "Jatobá", "Caju"], (await ListarAsync()).Select(v => v.Empresa));
    }

    [Fact]
    public async Task Listar_segue_a_ordem_das_colunas_do_quadro()
    {
        var baru = await CriarAsync("Baru");
        var arara = await CriarAsync("Arara");
        await CriarAsync("Jatobá");
        await MoverAsync(baru.Id, new { etapa = Etapa.Encerrada });
        await MoverAsync(arara.Id, new { etapa = Etapa.Candidatei });

        // Em ordem alfabética do banco ficaria Candidatei, Encerrada, QueroAplicar.
        Assert.Equal(
            [Etapa.QueroAplicar, Etapa.Candidatei, Etapa.Encerrada],
            (await ListarAsync()).Select(v => v.Etapa));
    }

    [Fact]
    public async Task Mover_sem_etapa_devolve_400()
    {
        var vaga = await CriarAsync("Caju");

        var resposta = await MoverAsync(vaga.Id, new { });

        Assert.Equal(HttpStatusCode.BadRequest, resposta.StatusCode);
    }

    [Fact]
    public async Task Uma_conta_nao_ve_nem_mexe_nas_vagas_de_outra()
    {
        var daAna = await CriarAsync("Agro Jatobá");
        var (bia, _) = await api.ClienteLogadoAsync("bia@email.com", Ct);
        using var _ = bia;

        Assert.Empty((await bia.GetFromJsonAsync<List<VagaResposta>>("/api/vagas", Json, Ct))!);
        // 404, e não 403: para a outra conta, a vaga nem existe.
        Assert.Equal(HttpStatusCode.NotFound, (await bia.GetAsync($"/api/vagas/{daAna.Id}", Ct)).StatusCode);
        var mover = await bia.PatchAsJsonAsync($"/api/vagas/{daAna.Id}/etapa", new { etapa = Etapa.Encerrada }, Json, Ct);
        Assert.Equal(HttpStatusCode.NotFound, mover.StatusCode);

        Assert.Equal(Etapa.QueroAplicar, (await ListarAsync()).Single().Etapa);
    }

    [Fact]
    public async Task Sem_token_as_vagas_ficam_fechadas()
    {
        using var semLogin = api.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await semLogin.GetAsync("/api/vagas", Ct)).StatusCode);
        var criar = await semLogin.PostAsJsonAsync("/api/vagas", new { empresa = "Caju", cargo = "Dev", encaixe = 50 }, Json, Ct);
        Assert.Equal(HttpStatusCode.Unauthorized, criar.StatusCode);
    }

    [Fact]
    public async Task Health_check_confere_o_banco_sem_pedir_login()
    {
        using var semLogin = api.CreateClient();
        var resposta = await semLogin.GetAsync("/health", Ct);

        Assert.Equal(HttpStatusCode.OK, resposta.StatusCode);
        Assert.Equal("Healthy", await resposta.Content.ReadAsStringAsync(Ct));
    }
}
