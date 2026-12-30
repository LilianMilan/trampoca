/** Minúsculas e sem acento, para comparar "Híbrido" com "hibrido". */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Procura a palavra inteira: "java" não acha dentro de "javascript", e "git" não acha em "github".
 * O texto já deve estar normalizado.
 */
export function contemTermo(texto: string, termo: string): boolean {
  return new RegExp(`(?<![a-z0-9])${escapar(termo)}(?![a-z0-9])`).test(texto);
}

/** "a", "a e b", "a, b e c". */
export function juntar(itens: string[]): string {
  if (itens.length <= 1) return itens.join('');
  return `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`;
}

export function reais(valor: number): string {
  return `R$ ${valor.toLocaleString('pt-BR')}`;
}

/** "R$ 8 a 10 mil", "R$ 7.500 a 9.000", "até R$ 6 mil". */
export function faixaSalarial(min: number, max: number): string {
  const emMil = min % 1000 === 0 && max % 1000 === 0;
  const f = (v: number) => (emMil ? String(v / 1000) : v.toLocaleString('pt-BR'));
  const sufixo = emMil ? ' mil' : '';
  if (min === max) return `R$ ${f(min)}${sufixo}`;
  return `R$ ${f(min)} a ${f(max)}${sufixo}`;
}
