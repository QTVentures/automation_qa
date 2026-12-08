import type { Locator, Page } from '@playwright/test';

/** Elementos que podem ser a linha de um movimento. Trocar por data-testid quando existir. */
const LINHA = 'li, [role="listitem"], [role="row"], a, button';

/**
 * Linha de um movimento (extrato ou atividade recente da Home), achada pelo
 * nome da contraparte: o elemento de linha mais interno que contém o nome.
 * Use nomes de contraparte diferentes em cada movimento do teste.
 */
export function linhaDoMovimento(escopo: Page | Locator, contraparte: string): Locator {
  return escopo.locator(LINHA).filter({ hasText: contraparte }).last();
}

/** Link (`<a href>`) que abre o comprovante a partir da linha, se houver. */
export function linkDaLinha(linha: Locator): Locator {
  return linha.locator('xpath=ancestor-or-self::a[@href]');
}

/**
 * O valor da linha está riscado? Aceita `<s>`/`<del>` ou `text-decoration:
 * line-through` no próprio texto ou num elemento entre ele e a linha.
 */
export async function valorEstaRiscado(linha: Locator, valor: RegExp): Promise<boolean> {
  return linha
    .getByText(valor)
    .first()
    .evaluate((elemento, seletorDaLinha) => {
      for (let atual: Element | null = elemento; atual; atual = atual.parentElement) {
        if (['S', 'DEL', 'STRIKE'].includes(atual.tagName)) return true;
        if (getComputedStyle(atual).textDecorationLine.includes('line-through')) return true;
        if (atual.matches(seletorDaLinha)) return false;
      }
      return false;
    }, LINHA);
}
