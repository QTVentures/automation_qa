import type { Locator, Page } from '@playwright/test';
import { TEXTOS } from '../textos';

const { doisFatores } = TEXTOS;

/** Tela "Confirme sua identidade" (/two-factor). */
export class DoisFatoresPage {
  readonly titulo: Locator;
  readonly campoCodigo: Locator;
  readonly botaoContinuar: Locator;

  constructor(page: Page) {
    this.titulo = page.getByText(doisFatores.titulo, { exact: true });
    // O plano não traz rótulo do campo; o primeiro campo da tela é o do código.
    this.campoCodigo = page.getByRole('textbox').first();
    this.botaoContinuar = page.getByRole('button', { name: doisFatores.botaoContinuar, exact: true });
  }

  async informarCodigo(codigo: string): Promise<void> {
    await this.campoCodigo.fill(codigo);
    await this.botaoContinuar.click();
  }
}
