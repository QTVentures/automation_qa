import type { Locator, Page } from '@playwright/test';
import { linhaDoMovimento, linkDaLinha, valorEstaRiscado } from '../componentes/LinhaDeMovimento';
import { TEXTOS } from '../../textos';

const { rotas } = TEXTOS;

/** Extrato (/statement). */
export class ExtratoPage {
  constructor(private readonly page: Page) {}

  async abrir(): Promise<void> {
    await this.page.goto(rotas.extrato);
  }

  linha(contraparte: string): Locator {
    return linhaDoMovimento(this.page, contraparte);
  }

  linkDaLinha(linha: Locator): Locator {
    return linkDaLinha(linha);
  }

  valorRiscado(linha: Locator, valor: RegExp): Promise<boolean> {
    return valorEstaRiscado(linha, valor);
  }
}
