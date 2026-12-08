import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';
import { TEXTOS } from '../textos';
import { GavetaDeLancamento } from './componentes/GavetaDeLancamento';

/** Financeiro > Entradas (/cadastro-receita). */
export class EntradasPage {
  readonly botaoCriar: Locator;
  readonly gaveta: GavetaDeLancamento;

  constructor(private readonly page: Page) {
    this.botaoCriar = page.getByRole('button', { name: TEXTOS.entradas.botaoCriar });
    this.gaveta = new GavetaDeLancamento(page);
  }

  async abrir(): Promise<void> {
    await this.page.goto(ROTAS.entradas);
  }

  async abrirCriacao(): Promise<void> {
    await this.botaoCriar.click();
  }
}
