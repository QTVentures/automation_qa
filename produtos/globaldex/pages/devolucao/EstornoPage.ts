import type { Locator, Page } from '@playwright/test';
import { campoPorTexto } from '../../../../core/ui/campos';
import { digitosEmCentavos } from '../../../../core/dinheiro';
import { TEXTOS } from '../../textos';

const { estorno, rotas } = TEXTOS;

/** "Estornar PIX" (/statement/refund/:invoiceId) e a folha "Confirme o estorno". */
export class EstornoPage {
  readonly titulo: Locator;
  readonly pergunta: Locator;
  /** Bloco "Disponível para estornar" com o valor ao lado. */
  readonly disponivel: Locator;
  readonly campoValor: Locator;
  readonly campoMensagem: Locator;
  readonly botaoContinuar: Locator;

  readonly folhaDeConfirmacao: Locator;
  readonly explicacaoConfirmacao: Locator;
  readonly campoCodigo: Locator;
  readonly botaoConfirmar: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByText(estorno.titulo, { exact: true });
    this.pergunta = page.getByText(estorno.pergunta);
    this.disponivel = page
      .getByText(estorno.disponivel)
      .first()
      .locator('xpath=ancestor::*[self::div or self::li or self::p or self::section][1]');
    // O roteiro não traz rótulo do campo de valor: é o primeiro campo da tela.
    this.campoValor = page.getByRole('textbox').first();
    this.campoMensagem = campoPorTexto(page, estorno.campoMensagem);
    this.botaoContinuar = page.getByRole('button', { name: estorno.botaoContinuar, exact: true });

    this.folhaDeConfirmacao = page.getByRole('dialog').filter({ hasText: estorno.tituloConfirmacao });
    this.explicacaoConfirmacao = this.folhaDeConfirmacao.getByText(estorno.explicacaoConfirmacao);
    this.campoCodigo = this.folhaDeConfirmacao.getByRole('textbox').first();
    this.botaoConfirmar = this.folhaDeConfirmacao.getByRole('button', { name: new RegExp(estorno.botaoConfirmar, 'i') });
  }

  async abrir(idDaInvoice: string): Promise<void> {
    await this.page.goto(`${rotas.estorno}/${idDaInvoice}`);
  }

  /** O campo tem máscara de moeda: R$ 50,00 se digita como "5000". */
  async informarValor(reais: number): Promise<void> {
    await this.campoValor.click();
    await this.campoValor.pressSequentially(digitosEmCentavos(reais));
  }

  async pedirEstornoDe(reais: number, mensagem?: string): Promise<void> {
    await this.informarValor(reais);
    if (mensagem !== undefined) await this.campoMensagem.fill(mensagem);
    await this.botaoContinuar.click();
  }

  async confirmarComCodigo(codigo: string): Promise<void> {
    await this.campoCodigo.fill(codigo);
    await this.botaoConfirmar.click();
  }
}
