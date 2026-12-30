import { VAGA_DE_EXEMPLO } from '../encaixe/vaga-exemplo';

/**
 * Textos FICTÍCIOS das vagas de exemplo do quadro. Empresas, valores e contatos são inventados.
 * Cada texto foi escrito para a análise por regras dar o % que o cartão mostra
 * (o teste de vagas-exemplo confere isso).
 */
export const TEXTOS_DE_EXEMPLO: Record<number, string> = {
  // A Fintech Arara usa a mesma vaga do botão "Usar um exemplo" do Analisar.
  4: VAGA_DE_EXEMPLO,

  1: `Dev Angular Pleno
Agro Jatobá

Sobre a vaga
Você vai cuidar do painel que produtores usam para acompanhar a safra e as entregas.

Requisitos
- 3+ anos de experiência com front-end
- Angular e TypeScript
- RxJS no dia a dia
- Git
- Testes unitários com Jasmine
- Sass
- NgRx para estado da aplicação

Diferenciais
- Testes de ponta a ponta com Cypress
- Docker

Trabalho 100% remoto. Contratação CLT.
Faixa salarial: R$ 7.000 a R$ 9.000.`,

  2: `Front-end Pleno
Banco Caju

Sobre a vaga
Time de canais digitais do banco, cuidando das telas de investimentos.

Requisitos
- Vue.js e JavaScript
- TypeScript
- Testes com Jest
- Git
- Integração com APIs em Java e Spring
- Micro-frontends
- Inglês avançado para conversar com o time de fora

Diferenciais
- Kubernetes

Modelo híbrido: 3 dias por semana no escritório em Curitiba.
Contratação CLT. Faixa salarial: R$ 8 a 10 mil.`,

  3: `Front-end Sênior
Mercado Ingá

Sobre a vaga
Buscamos uma pessoa sênior para liderar a evolução do e-commerce.

Requisitos
- 6 anos de experiência com desenvolvimento web
- React e Next.js
- TypeScript
- Node.js para o BFF
- Git
- Testes unitários
- Testes de ponta a ponta com Playwright
- Criar e manter o design system
- Acessibilidade (WCAG)

Diferenciais
- Sass

Remoto. PJ.`,

  5: `Dev Full Stack
Edtech Murici

Sobre a vaga
Você vai construir a plataforma de aulas ao vivo da Murici, do banco de dados à tela.

Requisitos
- React e TypeScript
- Node.js com NestJS
- PostgreSQL
- Docker
- Git
- Testes unitários

Diferenciais
- Tailwind

Trabalho remoto. CLT ou PJ.`,

  6: `Dev Angular
Logística Pequi

Sobre a vaga
Time que cuida do rastreio de entregas em tempo real.

Requisitos
- Angular e TypeScript
- RxJS
- NgRx
- Git
- Testes unitários com Jasmine

Diferenciais
- Node.js
- Cypress
- Azure

Híbrido: 2 dias por semana no escritório em São Paulo.
Inglês técnico. CLT.`,

  7: `Dev Angular
Loja Pitanga

Sobre a vaga
Você vai evoluir o checkout e a vitrine da Pitanga, que vende para todo o Brasil.

Requisitos
- Angular e TypeScript
- RxJS
- Tailwind
- Git
- Testes unitários com Jest
- Integração com APIs REST

Diferenciais
- Node.js

Remoto, com encontros do time uma vez por trimestre. CLT.`,

  8: `Dev Full Stack
Saúde Ipê

Sobre a vaga
Sistema de agendamento e prontuário usado em clínicas do interior paulista.

Requisitos
- Angular e TypeScript
- RxJS
- APIs em .NET com C#
- Git
- Testes unitários

Diferenciais
- Testes de ponta a ponta com Playwright

Modelo híbrido: 3 dias por semana no escritório em Campinas.
Inglês intermediário. CLT.`,

  9: `Front-end Pleno
Seguros Baru

Sobre a vaga
Time que cuida do simulador de seguros e da área do cliente.

Requisitos
- Vue.js e JavaScript
- TypeScript
- CSS bem organizado
- Git
- Testes unitários
- Testes de ponta a ponta com Cypress
- Figma para conversar com o time de design

Diferenciais
- Sass
- GraphQL

Trabalho presencial no escritório de São Paulo. CLT.`,

  10: `Dev Angular
Mídia Umbu

Sobre a vaga
Você vai cuidar do portal de notícias e do painel da redação.

Requisitos
- Angular e TypeScript
- RxJS
- NgRx
- Storybook
- Git
- Inglês fluente

Remoto. PJ.`,
};
