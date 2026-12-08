import type { Locator, Page } from '@playwright/test';
import { RevisaoPage } from '../RevisaoPage';
import { TEXTOS } from '../../textos';

const { pix, arroba, conta } = TEXTOS;

/**
 * "Revisar dados" do PIX: /send/review (chave e @) e /pay/pix/review (Copia e Cola com valor).
 */
export class RevisaoPixPage extends RevisaoPage {
  readonly tarifas: Locator;
  readonly avisoArrobaRecusado: Locator;
  readonly contaDeOrigem: Locator;
  readonly instituicaoFixa: Locator;

  constructor(page: Page) {
    super(page);
    this.tarifas = page.getByText(pix.impostosETarifas);
    this.avisoArrobaRecusado = page.getByText(arroba.naoPodeEnviar);
    this.contaDeOrigem = page.getByText(conta.contaDeOrigem);
    this.instituicaoFixa = page.getByText(conta.instituicaoFixaDaRevisao);
  }

  /** "Você envia exatamente R$ 7,00" (texto do F07, passo 4). */
  valorEnviado(valorEmReais: RegExp): Locator {
    return this.page.getByText(valorEmReais).first();
  }
}
