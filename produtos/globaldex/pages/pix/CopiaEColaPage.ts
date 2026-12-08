import type { Locator, Page } from '@playwright/test';
import { campoPorTexto } from '../../../../core/ui/campos';
import { TEXTOS } from '../../textos';

const { copiaECola, rotas } = TEXTOS;

/**
 * "Pagar PIX" · Digite ou cole o código (/pay/pix-code).
 * No app, chega-se aqui por "Digitar código" no leitor de QR (F09); o teste
 * abre a rota direto. Conferir no stage se ela abre sem passar pelo leitor.
 */
export class CopiaEColaPage {
  readonly titulo: Locator;
  readonly campoCodigo: Locator;
  readonly botaoContinuar: Locator;
  readonly avisoCodigoInvalido: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByText(copiaECola.titulo, { exact: true });
    this.campoCodigo = campoPorTexto(page, copiaECola.campoCodigo);
    this.botaoContinuar = page.getByRole('button', { name: copiaECola.botaoContinuar, exact: true });
    this.avisoCodigoInvalido = page.getByText(copiaECola.codigoInvalido);
  }

  async abrir(): Promise<void> {
    await this.page.goto(rotas.copiaECola);
  }

  async pagarCodigo(brCode: string): Promise<void> {
    await this.campoCodigo.fill(brCode);
    await this.botaoContinuar.click();
  }
}
