import type { Locator, Page } from '@playwright/test';
import { digitosEmCentavos } from '../../../../core/dinheiro';
import { TEXTOS } from '../../textos';

const { receber, rotas } = TEXTOS;

/** Botão ou link pelo nome (a Home e o Receber podem usar qualquer um dos dois). */
const acao = (page: Page, nome: string) =>
  page.getByRole('button', { name: nome, exact: true }).or(page.getByRole('link', { name: nome, exact: true })).first();

/**
 * Cobrança PIX (F14): "Cobrança PIX" (/receive/pix) → "Gerando sua cobrança"
 * (/receive/pix/generating) → "Cobrança gerada" (/receive/pix/charge).
 */
export class CobrancaPixPage {
  readonly botaoReceber: Locator;
  readonly botaoGerarCobrancaPix: Locator;

  readonly titulo: Locator;
  readonly pergunta: Locator;
  readonly cobrandoEsseValor: Locator;
  readonly campoValor: Locator;
  readonly botaoGerarCobranca: Locator;

  readonly gerando: Locator;
  readonly cobrancaGerada: Locator;
  readonly rotuloValor: Locator;
  readonly rotuloCodigo: Locator;
  readonly botaoCopiar: Locator;
  readonly botaoCompartilharQr: Locator;
  readonly avisoCodigoCopiado: Locator;

  readonly falhaAoGerar: Locator;
  readonly botaoTentarDeNovo: Locator;
  readonly botaoVoltarAoInicio: Locator;

  constructor(private readonly page: Page) {
    this.botaoReceber = acao(page, receber.botaoReceber);
    this.botaoGerarCobrancaPix = acao(page, receber.gerarCobrancaPix);

    this.titulo = page.getByText(receber.titulo, { exact: true });
    this.pergunta = page.getByText(receber.pergunta);
    this.cobrandoEsseValor = page.getByText(receber.cobrandoEsseValor);
    // O roteiro não traz rótulo do campo: é o único campo da tela.
    this.campoValor = page.getByRole('textbox').first();
    this.botaoGerarCobranca = page.getByRole('button', { name: receber.botaoGerarCobranca, exact: true });

    this.gerando = page.getByText(receber.gerando);
    this.cobrancaGerada = page.getByText(receber.cobrancaGerada, { exact: true });
    this.rotuloValor = page.getByText(receber.valor);
    this.rotuloCodigo = page.getByText(receber.codigoCopiaECola);
    this.botaoCopiar = page.getByRole('button', { name: receber.botaoCopiar, exact: true });
    this.botaoCompartilharQr = acao(page, receber.compartilharQr);
    this.avisoCodigoCopiado = page.getByText(receber.codigoCopiado);

    this.falhaAoGerar = page.getByText(receber.naoFoiPossivelGerar);
    this.botaoTentarDeNovo = acao(page, receber.botaoTentarDeNovo);
    this.botaoVoltarAoInicio = acao(page, receber.botaoVoltarAoInicio);
  }

  async abrir(): Promise<void> {
    await this.page.goto(rotas.receberPix);
  }

  async abrirCobrancaGeradaSemEstado(): Promise<void> {
    await this.page.goto(rotas.cobrancaGerada);
  }

  /** O campo tem máscara de moeda: R$ 1,00 se digita como "100". */
  async gerarCobrancaDe(reais: number): Promise<void> {
    await this.campoValor.click();
    await this.campoValor.pressSequentially(digitosEmCentavos(reais));
    await this.botaoGerarCobranca.click();
  }

  /** Texto que a área de transferência recebeu (precisa da permissão clipboard-read). */
  lerAreaDeTransferencia(): Promise<string> {
    return this.page.evaluate(() => navigator.clipboard.readText());
  }
}
