import type { Locator } from '@playwright/test';

export interface CoresDoElemento {
  readonly fundo: string;
  readonly texto: string;
}

/** Cor de fundo e do texto calculadas pelo navegador (rgb/rgba). */
export async function coresDe(elemento: Locator): Promise<CoresDoElemento> {
  return elemento.evaluate((el) => {
    const estilo = getComputedStyle(el);
    return { fundo: estilo.backgroundColor, texto: estilo.color };
  });
}

/** Canal predominante de uma cor "rgb(r, g, b)" ou "rgba(r, g, b, a)". Transparente vira 'nenhuma'. */
export function tomPredominante(cor: string): 'vermelho' | 'verde' | 'azul' | 'neutro' | 'nenhuma' {
  const numeros = cor.match(/[\d.]+/g)?.map(Number) ?? [];
  const [r, g, b, alfa = 1] = numeros;
  if (r === undefined || g === undefined || b === undefined || alfa === 0) return 'nenhuma';
  const maior = Math.max(r, g, b);
  if (maior - Math.min(r, g, b) < 20) return 'neutro';
  if (maior === b) return 'azul';
  if (maior === g) return 'verde';
  return 'vermelho';
}
