import type { Locator, Page } from '@playwright/test';
import { campoPorTexto } from '../../../../core/ui/campos';
import { TEXTOS } from '../../textos';

const { pix, arroba, rotas } = TEXTOS;

/** Passo 1 do PIX: "Quem você deseja pagar?" (/pay/pix). */
export class EnviarPixPage {
  readonly titulo: Locator;
  readonly campoDestino: Locator;
  readonly botaoContinuar: Locator;
  readonly botaoPagarPorArroba: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByText(pix.quemPagar, { exact: true });
    this.campoDestino = campoPorTexto(page, pix.campoDestino);
    this.botaoContinuar = page.getByRole('button', { name: pix.botaoContinuar, exact: true });
    this.botaoPagarPorArroba = page.getByRole('button', { name: arroba.botaoPagarPorArroba });
  }

  async abrir(): Promise<void> {
    await this.page.goto(rotas.enviarPix);
  }

  async informarChave(chave: string): Promise<void> {
    await this.campoDestino.fill(chave);
  }

  async continuarComChave(chave: string): Promise<void> {
    await this.informarChave(chave);
    await this.botaoContinuar.click();
  }
}
