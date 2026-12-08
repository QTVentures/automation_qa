import type { Page } from '@playwright/test';
import { TEXTOS } from '../../textos';

const { rotas } = TEXTOS;

/** Comprovante de um movimento (/statement/receipt/:id). */
export class ComprovantePage {
  constructor(private readonly page: Page) {}

  async abrir(idDaInvoice: string): Promise<void> {
    await this.page.goto(`${rotas.comprovante}/${idDaInvoice}`);
  }
}
