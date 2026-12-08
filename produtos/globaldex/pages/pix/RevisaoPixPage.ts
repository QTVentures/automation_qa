import type { Locator, Page } from '@playwright/test';
import { RevisaoPage } from '../RevisaoPage';
import { TEXTOS } from '../../textos';

const { pix, arroba } = TEXTOS;

/**
 * "Revisar dados" do PIX: /send/review (chave e @) e /pay/pix/review (Copia e Cola com valor).
 */
export class RevisaoPixPage extends RevisaoPage {
  readonly tarifas: Locator;
  readonly avisoArrobaRecusado: Locator;

  constructor(page: Page) {
    super(page);
    this.tarifas = page.getByText(pix.impostosETarifas);
    this.avisoArrobaRecusado = page.getByText(arroba.naoPodeEnviar);
  }

  /** "Você envia exatamente R$ 7,00" (texto do F07, passo 4). */
  valorEnviado(valorEmReais: RegExp): Locator {
    return this.page.getByText(valorEmReais).first();
  }
}
