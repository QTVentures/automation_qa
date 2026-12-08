import type { Locator, Page } from '@playwright/test';
import { TEXTOS } from '../../textos';

const { arroba } = TEXTOS;

/** "Pagar por @" (/pay/pix/nickname), aberta pelo botão de mesmo nome na tela PIX. */
export class PagarPorArrobaPage {
  readonly titulo: Locator;
  readonly campoArroba: Locator;
  readonly avisoNaoEncontrado: Locator;
  readonly avisoFormatoInvalido: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByText(arroba.titulo, { exact: true });
    // O roteiro não traz rótulo do campo: é o único campo da tela.
    this.campoArroba = page.getByRole('textbox').first();
    this.avisoNaoEncontrado = page.getByText(arroba.naoEncontrado);
    this.avisoFormatoInvalido = page.getByText(arroba.formatoInvalido);
  }

  async buscar(arrobaDoRecebedor: string): Promise<void> {
    await this.campoArroba.fill(arrobaDoRecebedor);
  }

  /** O resultado da busca mostra o usuário; tocar nele abre "Enviar Pix". */
  usuarioEncontrado(nome: string): Locator {
    return this.page.getByText(nome).first();
  }

  async escolher(arrobaDoRecebedor: string, nome: string): Promise<void> {
    await this.buscar(arrobaDoRecebedor);
    await this.usuarioEncontrado(nome).click();
  }
}
