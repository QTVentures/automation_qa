import type { Locator, Page } from '@playwright/test';

function escapar(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Rótulo de campo obrigatório, com o asterisco junto ou separado do texto
 * ("Empresa *", "E-mail*"). Os prints dos cards mostram os dois jeitos.
 */
export function rotuloObrigatorio(raiz: Page | Locator, texto: string): Locator {
  return raiz.getByText(new RegExp(`^${escapar(texto)}\\s*\\*$`)).first();
}

/** Rótulo sem asterisco (campo opcional). */
export function rotuloOpcional(raiz: Page | Locator, texto: string): Locator {
  return raiz.getByText(new RegExp(`^${escapar(texto)}$`)).first();
}

/** Campo pelo rótulo, com ou sem asterisco. */
export function campoPeloRotulo(raiz: Page | Locator, texto: string): Locator {
  const nome = new RegExp(`^${escapar(texto)}\\s*\\*?$`);
  return raiz.getByLabel(nome).or(raiz.getByRole('combobox', { name: nome })).first();
}

/**
 * Aba pelo nome: role="tab" (Dashboard e Cobranças usam) ou, na falta, um
 * botão fora do menu lateral. Na 1ª execução, o botão "Financeiro" do menu
 * vinha antes da aba "Financeiro" do Dashboard e era clicado no lugar dela.
 */
export function abaPeloNome(raiz: Page | Locator, nome: string | RegExp): Locator {
  const exato = typeof nome === 'string';
  const texto = typeof nome === 'string' ? new RegExp(`^\\s*${escapar(nome)}\\s*$`) : nome;
  const botaoForaDoMenu = raiz.locator('button:not(nav *):not(aside *):not([role="navigation"] *)').filter({ hasText: texto });
  return raiz.getByRole('tab', { name: nome, exact: exato }).or(botaoForaDoMenu).first();
}

/** Toggle (switch ou checkbox) pelo nome acessível. */
export function togglePeloNome(raiz: Page | Locator, nome: string): Locator {
  return raiz.getByRole('switch', { name: nome }).or(raiz.getByRole('checkbox', { name: nome })).first();
}
