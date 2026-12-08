import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';

export class BotsTelegramPage {
  readonly titulo: Locator;
  readonly tabListaBots: Locator;
  readonly tabNovoBot: Locator;
  readonly mensagemVazia: Locator;
  readonly btnNovoBotVazio: Locator;

  constructor(private readonly page: Page) {
    this.titulo        = page.locator('h1', { hasText: 'Bots Telegram' });
    this.tabListaBots  = page.locator('[role="tab"]', { hasText: 'Bots Telegram' });
    this.tabNovoBot    = page.locator('[role="tab"]', { hasText: 'Novo bot' });
    this.mensagemVazia = page.locator('h2', { hasText: 'Registre seu primeiro bot' });
    this.btnNovoBotVazio = page.locator('button', { hasText: 'Novo bot' }).last();
  }

  async abrir() { await this.page.goto(ROTAS.botsTelegram); }
}
