import type { Locator, Page } from '@playwright/test';
import { linhaDoMovimento, linkDaLinha, valorEstaRiscado } from './componentes/LinhaDeMovimento';
import { TEXTOS } from '../textos';

const { rotas } = TEXTOS;

/** Home (/): saldo e atividade recente. */
export class HomePage {
  constructor(private readonly page: Page) {}

  async abrir(): Promise<void> {
    await this.page.goto(rotas.home);
  }

  /** Linha da atividade recente. */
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
