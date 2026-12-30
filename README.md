# Trampoca

[![CI](https://github.com/LilianMilan/trampoca/actions/workflows/ci.yml/badge.svg)](https://github.com/LilianMilan/trampoca/actions/workflows/ci.yml)

> Cole a vaga. A gente organiza, responde e te prepara.

App web para devs pleno e sênior se recolocarem depois de um layoff. A pessoa cola uma vaga e ela vira um cartão num quadro, com análise de encaixe, respostas para formulários, acompanhamento e preparo para a entrevista.

## Status

- **Front-end (pronto para demonstração):** as telas Entrar / Criar conta, onboarding, Meu perfil, Início, Analisar vaga, Quadro (arrastar e soltar) e Cartão da vaga (encaixe, respostas, acompanhamento e preparo para entrevista).
- **Dados de exemplo:** ainda não existe back-end. O login é simulado, e as vagas, empresas e o perfil são fictícios e ficam só na memória do navegador. Recarregar a página volta tudo ao início. A análise de encaixe roda no navegador, por regras.
- **Próxima etapa:** o back-end em .NET 10, com API, PostgreSQL e login com JWT. Depois vêm a IA, os lembretes com RabbitMQ e o deploy na AWS.
- **CI:** a cada push, o GitHub Actions roda os testes e o build do front (selo acima).

## Tecnologias

- **Em uso:** Angular 22, Angular CDK (menu, drag-and-drop, layout, clipboard), TypeScript, Tailwind CSS 4, RxJS, Vitest, GitHub Actions
- **Planejadas:** .NET 10, EF Core, PostgreSQL, RabbitMQ, OpenAI, Docker, AWS

## Como rodar

Precisa do Node 24.15 ou mais novo.

```bash
cd frontend
npm install
npm start
```

Depois, abra http://localhost:4200.

Para rodar os testes: `npm test`.

## Pastas

- `frontend/`: aplicação Angular

## Licença

Copyright © 2026 Lilian Milan. Todos os direitos reservados.

Este repositório é público só para avaliação do meu trabalho (portfólio). Você pode ler o código, mas não pode copiar, modificar, distribuir nem usar em outro projeto sem a minha autorização por escrito. Veja [LICENSE](LICENSE).
