import type { Locator, Page } from '@playwright/test';

/**
 * Campo de formulário pelo texto que o usuário vê, seja rótulo (label/aria) ou
 * placeholder. O plano traz o texto exato ("Seu e-mail"), mas nem sempre diz se
 * é rótulo ou placeholder; assim o Page Object não depende desse detalhe.
 */
export function campoPorTexto(page: Page | Locator, texto: string): Locator {
  return page.getByLabel(texto, { exact: true }).or(page.getByPlaceholder(texto, { exact: true })).first();
}
