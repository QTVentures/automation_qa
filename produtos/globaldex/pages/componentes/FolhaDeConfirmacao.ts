import type { Locator, Page } from '@playwright/test';
import { TEXTOS } from '../../textos';

const { pix } = TEXTOS;

/**
 * Folha "Confirme a transferência" (step-up): código de 6 dígitos ou passkey.
 * Mesma folha no PIX e no boleto.
 */
export class FolhaDeConfirmacao {
  readonly folha: Locator;
  readonly campoCodigo: Locator;
  readonly botaoConfirmarPagamento: Locator;

  constructor(page: Page) {
    this.folha = page.getByRole('dialog').filter({ hasText: pix.tituloConfirmacao });
    this.campoCodigo = this.folha.getByRole('textbox').first();
    this.botaoConfirmarPagamento = this.folha.getByRole('button', { name: pix.botaoConfirmarPagamento });
  }

  async confirmarCom(codigo: string): Promise<void> {
    await this.campoCodigo.fill(codigo);
    await this.botaoConfirmarPagamento.click();
  }
}
