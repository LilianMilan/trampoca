import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Lugar das telas que ainda não foram feitas. O nome vem do campo `data` da rota. */
@Component({
  selector: 'app-em-construcao',
  imports: [RouterLink],
  template: `
    <main class="mx-auto flex max-w-[1200px] flex-col items-start gap-3 px-5 py-8 lg:px-8">
      <h1 class="titulo text-[32px] lg:text-[44px]">{{ tela() }}</h1>
      <p class="text-suave">Essa tela chega numa próxima etapa.</p>
      <a routerLink="/inicio" class="flex min-h-11 items-center font-semibold underline"
        >Voltar para o início</a
      >
    </main>
  `,
})
export class EmConstrucao {
  /** Preenchido pelo router (withComponentInputBinding). */
  readonly tela = input('Em construção');
}
