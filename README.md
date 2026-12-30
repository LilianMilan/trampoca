# Trampoca

[![CI](https://github.com/LilianMilan/trampoca/actions/workflows/ci.yml/badge.svg)](https://github.com/LilianMilan/trampoca/actions/workflows/ci.yml)

> Cole a vaga. A gente organiza, responde e te prepara.

App web para devs pleno e sênior se recolocarem depois de um layoff. A pessoa cola uma vaga e ela vira um cartão num quadro, com análise de encaixe, respostas para formulários, acompanhamento e preparo para a entrevista.

## Status

- **Front-end (pronto para demonstração):** as telas Entrar / Criar conta, onboarding, Meu perfil, Início, Analisar vaga, Quadro (arrastar e soltar) e Cartão da vaga (encaixe, respostas, acompanhamento e preparo para entrevista).
- **Dados de exemplo:** o front ainda não conversa com a API. O login é simulado, e as vagas, empresas e o perfil são fictícios e ficam só na memória do navegador. Recarregar a página volta tudo ao início. A análise de encaixe roda no navegador, por regras.
- **Back-end em .NET 10 (em construção):** a API já tem cadastro e login com JWT (senha guardada só como hash, limite de tentativas) e as vagas salvas no PostgreSQL, separadas por conta (listar, ver, criar e mover de etapa), com testes e Docker. Os próximos passos são a ligação com o front, o perfil, os lembretes com RabbitMQ, a IA e o deploy na AWS.
- **CI:** a cada push, o GitHub Actions roda os testes e o build do front e do back (selo acima).

## Tecnologias

- **Front-end:** Angular 22, Angular CDK (menu, drag-and-drop, layout, clipboard), TypeScript, Tailwind CSS 4, RxJS, Vitest
- **Back-end:** .NET 10 (C#), ASP.NET Core com Controllers, autenticação JWT, rate limiting, EF Core 10, PostgreSQL 18, OpenAPI + Scalar, xUnit v3, Testcontainers
- **Infra:** Docker, Docker Compose, GitHub Actions
- **Planejadas:** RabbitMQ, OpenAI, AWS

## Como rodar

### Front-end

Precisa do Node 24.15 ou mais novo.

```bash
cd frontend
npm install
npm start
```

Depois, abra http://localhost:4200. Para rodar os testes: `npm test`.

### Back-end

Precisa do Docker. Para subir a API e o PostgreSQL juntos:

```bash
docker compose up --build
```

A API fica em http://localhost:5080. A documentação navegável fica em http://localhost:5080/scalar e o health check em http://localhost:5080/health.

As rotas de vagas pedem login. Crie uma conta em `POST /api/auth/cadastro` (ou entre em `POST /api/auth/login`) e mande o token que volta no cabeçalho `Authorization: Bearer <token>`. No Scalar, cole o token em "Authentication".

Para programar na API, precisa também do SDK do .NET 10. Suba só o banco e rode a API pelo `dotnet`:

```bash
docker compose up -d banco
cd backend
dotnet run --project src/Trampoca.Api
```

Para rodar os testes, com o Docker aberto: `dotnet test` dentro de `backend/`. Os testes de integração sobem um PostgreSQL próprio, temporário.

## Organização

- `frontend/`: aplicação Angular
- `backend/src/Trampoca.Domain/`: regras de negócio (a conta, a vaga, as etapas, a ordem do quadro), sem banco nem HTTP
- `backend/src/Trampoca.Infrastructure/`: EF Core, PostgreSQL, migrations e hash de senha
- `backend/src/Trampoca.Api/`: controllers, autenticação (JWT), contratos do JSON e configuração
- `backend/tests/Trampoca.Tests/`: testes do domínio e da API
- `compose.yaml`: ambiente local com API e banco

## Licença

Copyright © 2026 Lilian Milan. Todos os direitos reservados.

Este repositório é público só para avaliação do meu trabalho (portfólio). Você pode ler o código, mas não pode copiar, modificar, distribuir nem usar em outro projeto sem a minha autorização por escrito. Veja [LICENSE](LICENSE).
