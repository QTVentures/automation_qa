import type { Locator, Page } from '@playwright/test';
import { TEXTOS } from '../../textos';

const { comprovante, rotas } = TEXTOS;

/** Comprovante de um movimento (/statement/receipt/:id). */
export class ComprovantePage {
  readonly tituloRecebimentoPix: Locator;
  readonly tituloReembolsoRecebido: Locator;
  readonly tituloRecebimentoReembolsado: Locator;
  readonly tituloReembolsoSolicitado: Locator;
  readonly tituloTransferencia: Locator;

  readonly dadosDoRemetente: Locator;
  readonly verTaxas: Locator;
  readonly folhaDeTaxas: Locator;
  readonly detalhamentoDasTaxas: Locator;
  readonly botaoEntendi: Locator;
  readonly botaoCompartilhar: Locator;
  readonly avisoComprovanteBaixado: Locator;
  readonly botaoReembolso: Locator;

  constructor(private readonly page: Page) {
    this.tituloRecebimentoPix = page.getByText(comprovante.tituloRecebimentoPix, { exact: true });
    this.tituloReembolsoRecebido = page.getByText(comprovante.tituloReembolsoRecebido, { exact: true });
    this.tituloRecebimentoReembolsado = page.getByText(comprovante.tituloRecebimentoReembolsado, { exact: true });
    this.tituloReembolsoSolicitado = page.getByText(comprovante.tituloReembolsoSolicitado, { exact: true });
    this.tituloTransferencia = page.getByText(comprovante.tituloTransferencia, { exact: true });

    this.dadosDoRemetente = page.getByText(comprovante.dadosDoRemetente);
    this.verTaxas = page.getByText(comprovante.verTaxas);
    this.folhaDeTaxas = page.getByRole('dialog').filter({ hasText: comprovante.detalhamentoDasTaxas });
    this.detalhamentoDasTaxas = this.folhaDeTaxas.getByText(comprovante.detalhamentoDasTaxas);
    this.botaoEntendi = this.folhaDeTaxas.getByRole('button', { name: comprovante.botaoEntendi });
    this.botaoCompartilhar = page.getByRole('button', { name: comprovante.botaoCompartilhar, exact: true });
    this.avisoComprovanteBaixado = page.getByText(comprovante.comprovanteBaixado);
    this.botaoReembolso = page.getByRole('button', { name: comprovante.botaoReembolso, exact: true });
  }

  async abrir(idDaInvoice: string): Promise<void> {
    await this.page.goto(`${rotas.comprovante}/${idDaInvoice}`);
  }

  /**
   * O bloco do campo: o elemento mais próximo que envolve o rótulo (ex.: "Você
   * enviou") e o valor ao lado. Trocar por data-testid quando existir.
   */
  campo(rotulo: string): Locator {
    return this.page
      .getByText(rotulo, { exact: true })
      .first()
      .locator('xpath=ancestor::*[self::div or self::li or self::tr or self::dl or self::section][1]');
  }
}
