import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AGORA, dataCurta, diasAte, quando } from '../../core/tempo/agora';
import { Lembrete, Vaga } from '../../core/vagas/vaga';
import { Vagas } from '../../core/vagas/vagas';
import { EstadoSalvar, salvarAoDigitar } from '../../shared/forms/salvar-ao-digitar';
import { Botao } from '../../shared/ui/botao';
import { Campo } from '../../shared/ui/campo';
import { Card } from '../../shared/ui/card';
import { naoNoPassado, novoLembrete } from './lembrete-form';

@Component({
  selector: 'app-aba-acompanhamento',
  imports: [ReactiveFormsModule, Botao, Campo, Card],
  host: { class: 'grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start' },
  templateUrl: './aba-acompanhamento.html',
})
export class AbaAcompanhamento {
  private readonly vagas = inject(Vagas);
  private readonly agora = inject(AGORA);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly vaga = input.required<Vaga>();

  protected readonly dataCurta = dataCurta;
  protected readonly anuncio = signal('');

  protected readonly lembretes = computed(() => {
    const agora = this.agora();
    return this.vaga().lembretes.map((l) => ({
      lembrete: l,
      quando: quando(l.data, agora, l.comHora),
      urgente: diasAte(l.data, agora) <= 0,
    }));
  });

  // Recrutador
  protected readonly novoRecrutador = signal(false);
  protected tentouRecrutador = false;
  protected readonly formRecrutador = this.fb.group({
    nome: ['', [Validators.required, Validators.pattern(/\S/)]],
    papel: [''],
    contato: [''],
  });

  // Lembrete
  protected readonly novoLembrete = signal(false);
  protected tentouLembrete = false;
  protected readonly formLembrete = this.fb.group({
    titulo: ['', [Validators.required, Validators.pattern(/\S/)]],
    dia: ['', [Validators.required, naoNoPassado(this.agora)]],
    hora: [''],
  });

  // Anotações
  protected readonly notas = new FormControl('', { nonNullable: true });
  protected estadoNotas!: () => EstadoSalvar;

  ngOnInit(): void {
    this.notas.setValue(this.vaga().notas);
    this.estadoNotas = salvarAoDigitar(
      this.notas,
      (v) => this.vagas.salvarNotas(this.vaga().id, v),
      this.destroyRef,
    );
  }

  protected erroRecrutador(): string | null {
    const c = this.formRecrutador.controls.nome;
    return c.invalid && (c.touched || this.tentouRecrutador) ? 'Diz o nome da pessoa.' : null;
  }

  protected adicionarRecrutador(): void {
    if (this.formRecrutador.invalid) {
      this.tentouRecrutador = true;
      this.formRecrutador.markAllAsTouched();
      document.getElementById('recrutador-nome')?.focus();
      return;
    }
    const { nome, papel, contato } = this.formRecrutador.getRawValue();
    this.vagas.adicionarRecrutador(this.vaga().id, {
      nome: nome.trim(),
      papel: papel.trim(),
      contato: contato.trim(),
    });
    this.anuncio.set(`${nome.trim()} entrou na lista de recrutadores.`);
    this.fecharRecrutador();
  }

  protected fecharRecrutador(): void {
    this.formRecrutador.reset();
    this.tentouRecrutador = false;
    this.novoRecrutador.set(false);
  }

  protected removerRecrutador(id: number, nome: string): void {
    this.vagas.removerRecrutador(this.vaga().id, id);
    this.anuncio.set(`${nome} saiu da lista de recrutadores.`);
  }

  /** Atalho: "Novo follow-up em 3 dias". */
  protected followUpEm(dias: number): void {
    const agora = this.agora();
    const data = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + dias);
    this.vagas.adicionarLembrete(this.vaga().id, {
      titulo: `Follow-up: ${this.vaga().empresa}`,
      data,
      comHora: false,
    });
    this.anuncio.set(`Follow-up marcado para ${quando(data, agora)}.`);
  }

  protected erroLembrete(campo: 'titulo' | 'dia'): string | null {
    const c = this.formLembrete.controls[campo];
    if (!c.invalid || (!c.touched && !this.tentouLembrete)) return null;
    if (campo === 'titulo') return 'Diz o que é para lembrar.';
    return c.hasError('passado') ? 'Escolha hoje ou um dia depois.' : 'Escolha o dia.';
  }

  protected adicionarLembrete(): void {
    const { titulo, dia, hora } = this.formLembrete.getRawValue();
    const lembrete = this.formLembrete.valid ? novoLembrete(titulo, dia, hora) : null;
    if (!lembrete) {
      this.tentouLembrete = true;
      this.formLembrete.markAllAsTouched();
      const primeiro = this.formLembrete.controls.titulo.invalid
        ? 'lembrete-titulo'
        : 'lembrete-dia';
      document.getElementById(primeiro)?.focus();
      return;
    }
    this.vagas.adicionarLembrete(this.vaga().id, lembrete);
    this.anuncio.set(`Lembrete "${lembrete.titulo}" marcado.`);
    this.fecharLembrete();
  }

  protected fecharLembrete(): void {
    this.formLembrete.reset();
    this.tentouLembrete = false;
    this.novoLembrete.set(false);
  }

  protected concluir(lembrete: Lembrete): void {
    this.vagas.concluirLembrete(this.vaga().id, lembrete);
    this.anuncio.set(`"${lembrete.titulo}" concluído e guardado na linha do tempo.`);
  }
}
