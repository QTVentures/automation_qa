import type { Locator, Page } from '@playwright/test';
import { digitosEmCentavos } from '../../../../core/dinheiro';
import { TEXTOS } from '../../textos';

const { pix } = TEXTOS;

/** Passo 2 do PIX: "Quanto você quer enviar?" (/send/pix-amount). */
export class ValorPixPage {
  readonly titulo: Locator;
  readonly campoValor: Locator;
  readonly disponivel: Locator;
  readonly avisoSaldoInsuficiente: Locator;
  readonly botaoRevisar: Locator;

  constructor(page: Page) {
    this.titulo = page.getByText(pix.tituloValor, { exact: true });
    this.campoValor = page.getByRole('textbox').first();
    this.disponivel = page.getByText(pix.disponivel);
    this.avisoSaldoInsuficiente = page.getByText(pix.saldoInsuficiente, { exact: true });
    this.botaoRevisar = page.getByRole('button', { name: pix.botaoRevisar, exact: true });
  }

  /** O campo tem máscara de moeda: R$ 7,00 se digita como "700". */
  async informarValor(reais: number): Promise<void> {
    await this.campoValor.click();
    await this.campoValor.pressSequentially(digitosEmCentavos(reais));
  }

  async revisarEnvioDe(reais: number): Promise<void> {
    await this.informarValor(reais);
    await this.botaoRevisar.click();
  }
}
