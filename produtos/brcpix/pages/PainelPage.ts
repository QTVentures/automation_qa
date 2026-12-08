import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';

export class PainelPage {
  readonly titulo: Locator;
  readonly navTrocar: Locator;
  readonly navEnviar: Locator;
  readonly navReceber: Locator;
  readonly navHistorico: Locator;

  constructor(private readonly page: Page) {
    this.titulo      = page.locator('h1').first();
    this.navTrocar   = page.locator('a[href="/painel/swap"]').first();
    this.navEnviar   = page.locator('a[href="/painel/saques"]').first();
    this.navReceber  = page.locator('a[href="/painel/cobrancas"]').first();
    this.navHistorico = page.locator('a[href="/painel/transacoes"]').first();
  }

  async abrir() { await this.page.goto(ROTAS.painel); }
}
