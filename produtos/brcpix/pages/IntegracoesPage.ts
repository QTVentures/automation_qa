import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';

export class IntegracoesPage {
  readonly titulo: Locator;
  readonly btnNovoApp: Locator;
  readonly mensagemVazia: Locator;

  constructor(private readonly page: Page) {
    this.titulo       = page.locator('h1', { hasText: 'Integrações' });
    this.btnNovoApp   = page.locator('button', { hasText: 'Novo app' }).first();
    this.mensagemVazia = page.locator('h2', { hasText: 'Crie seu primeiro app' });
  }

  async abrir() { await this.page.goto(ROTAS.integracoes); }
  async abrirModalNovoApp() { await this.btnNovoApp.click(); }
}
