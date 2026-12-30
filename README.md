# Trampoca

> Cole a vaga. A gente organiza, responde e te prepara.

App web para devs pleno e sênior se recolocarem depois de um layoff. A pessoa cola uma vaga e ela vira um cartão num quadro, com análise de encaixe, respostas para formulários, acompanhamento e preparo para a entrevista.

**Em construção.** Hoje existem as telas Entrar / Criar conta, onboarding, Meu perfil, Início, Analisar vaga, Quadro (arrastar e soltar) e Cartão da vaga (encaixe, respostas, acompanhamento e preparo para entrevista), com login simulado e dados de exemplo (ainda sem back-end). A análise de encaixe roda no navegador, por regras; a versão com IA vem com o back-end.

## Tecnologias

- **Em uso:** Angular 22, Angular CDK (menu, drag-and-drop, layout, clipboard), TypeScript, Tailwind CSS 4, RxJS, Vitest
- **Planejadas:** .NET 10, EF Core, PostgreSQL, RabbitMQ, OpenAI, Docker, GitHub Actions, AWS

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
