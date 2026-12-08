import type { Locator, Page } from '@playwright/test';
import { campoPorTexto } from '../../../../core/ui/campos';
import { TEXTOS } from '../../textos';

const { boleto, rotas } = TEXTOS;

/** "Pagar boleto" (/pay/boleto). */
export class PagarBoletoPage {
  readonly titulo: Locator;
  readonly campoCodigo: Locator;
  readonly botaoContinuar: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByText(boleto.titulo, { exact: true });
    this.campoCodigo = campoPorTexto(page, boleto.campoCodigo);
    this.botaoContinuar = page.getByRole('button', { name: boleto.botaoContinuar, exact: true });
  }

  async abrir(): Promise<void> {
    await this.page.goto(rotas.boleto);
  }

  async pagar(linhaDigitavel: string): Promise<void> {
    await this.campoCodigo.fill(linhaDigitavel);
    await this.botaoContinuar.click();
  }
}
