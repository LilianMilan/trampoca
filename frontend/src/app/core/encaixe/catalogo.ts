/**
 * Tecnologias que a análise sabe reconhecer. `familia` liga tecnologias parecidas:
 * se a vaga pede Vue e você tem Angular, o item vira "parcial", não "falta".
 * Os apelidos ficam em minúsculas e sem acento.
 */
export interface Tecnologia {
  nome: string;
  apelidos: string[];
  familia: string;
}

const t = (nome: string, familia: string, ...apelidos: string[]): Tecnologia => ({
  nome,
  familia,
  apelidos: apelidos.length ? apelidos : [nome.toLowerCase()],
});

export const CATALOGO: Tecnologia[] = [
  // Front-end
  t('Angular', 'framework-front'),
  t('React', 'framework-front', 'react', 'react.js', 'reactjs'),
  t('Vue', 'framework-front', 'vue', 'vue.js', 'vuejs'),
  t('Svelte', 'framework-front'),
  t('Next.js', 'framework-front', 'next.js', 'nextjs'),
  t('TypeScript', 'linguagem-js'),
  t('JavaScript', 'linguagem-js', 'javascript', 'ecmascript', 'es6'),
  t('HTML', 'web-base', 'html', 'html5'),
  t('CSS', 'css', 'css', 'css3'),
  t('Sass', 'css', 'sass', 'scss'),
  t('Tailwind', 'css', 'tailwind', 'tailwindcss'),
  t('RxJS', 'reativo'),
  t('NgRx', 'estado'),
  t('Redux', 'estado'),
  t('Acessibilidade', 'acessibilidade', 'acessibilidade', 'a11y', 'wcag'),
  t('Design system', 'design', 'design system', 'design systems'),
  t('Figma', 'design'),
  t('Storybook', 'design'),
  t('Micro-frontends', 'arquitetura-front', 'micro frontends', 'micro-frontends', 'microfrontends'),
  t('Webpack', 'build'),
  t('Vite', 'build'),
  // Back-end
  t('Node.js', 'backend-js', 'node.js', 'nodejs', 'node'),
  t('NestJS', 'backend-js', 'nestjs', 'nest.js'),
  t('Express', 'backend-js'),
  t('.NET', 'backend', '.net', 'dotnet', 'asp.net'),
  t('C#', 'linguagem-back', 'c#', 'csharp'),
  t('Java', 'linguagem-back'),
  t('Spring', 'backend', 'spring', 'spring boot'),
  t('Python', 'linguagem-back'),
  t('Django', 'backend'),
  t('Go', 'linguagem-back', 'golang'),
  t('PHP', 'linguagem-back'),
  t('Laravel', 'backend'),
  t('Ruby on Rails', 'backend', 'ruby on rails', 'rails'),
  t('Kotlin', 'mobile'),
  t('Swift', 'mobile'),
  t('React Native', 'mobile', 'react native'),
  t('Flutter', 'mobile'),
  t('REST', 'api', 'rest', 'restful', 'api rest', 'apis rest'),
  t('GraphQL', 'api'),
  t('Microsserviços', 'arquitetura', 'microsservicos', 'microservicos', 'microservices'),
  t('RabbitMQ', 'mensageria'),
  t('Kafka', 'mensageria'),
  // Dados
  t('SQL', 'sql'),
  t('PostgreSQL', 'sql', 'postgresql', 'postgres'),
  t('MySQL', 'sql'),
  t('SQL Server', 'sql', 'sql server'),
  t('MongoDB', 'nosql', 'mongodb', 'mongo'),
  t('Redis', 'nosql'),
  // Infra
  t('Docker', 'containers'),
  t('Kubernetes', 'containers', 'kubernetes', 'k8s'),
  t('AWS', 'nuvem', 'aws', 'amazon web services'),
  t('Azure', 'nuvem'),
  t('GCP', 'nuvem', 'gcp', 'google cloud'),
  t('Terraform', 'infra-codigo'),
  t('Linux', 'sistema'),
  t('Git', 'versionamento'),
  t('CI/CD', 'ci', 'ci/cd', 'ci cd', 'integracao continua'),
  t('GitHub Actions', 'ci', 'github actions'),
  t('Jenkins', 'ci'),
  // Qualidade e processo
  t(
    'Testes unitários',
    'testes',
    'testes unitarios',
    'teste unitario',
    'testes automatizados',
    'unit tests',
    'unit testing',
    'tdd',
  ),
  t('Jest', 'testes'),
  t('Jasmine', 'testes'),
  t('Vitest', 'testes'),
  t('Cypress', 'testes'),
  t('Playwright', 'testes'),
  t('Scrum', 'agil'),
  t('Kanban', 'agil'),
  t('Métodos ágeis', 'agil', 'metodologias ageis', 'metodos ageis', 'agile'),
];
