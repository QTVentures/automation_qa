import type { Locator, Page } from '@playwright/test';
import { TEXTOS } from '../../textos';

const { pix, boleto } = TEXTOS;

/**
 * Desfecho de um pagamento: "Pronto!" (/send/success, /pay/pix/success,
 * /pay/boleto/success) ou EST-01 "Não foi possível concluir".
 */
export class ResultadoPixPage {
  readonly pronto: Locator;
  readonly falha: Locator;
  readonly compartilharComprovante: Locator;
  readonly verNoExtrato: Locator;
  readonly botaoConcluir: Locator;
  readonly boletoPago: Locator;

  constructor(page: Page) {
    this.pronto = page.getByText(pix.pronto, { exact: true });
    this.falha = page.getByText(pix.naoFoiPossivelConcluir, { exact: true });
    this.compartilharComprovante = page.getByRole('button', { name: pix.compartilharComprovante });
    this.verNoExtrato = page.getByRole('button', { name: pix.verNoExtrato });
    this.botaoConcluir = page.getByRole('button', { name: pix.botaoConcluir, exact: true });
    this.boletoPago = page.getByText(boleto.boletoPago, { exact: true });
  }
}
