import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';

export class DocumentacaoPage {
  readonly titulo: Locator;
  readonly baseUrl: Locator;
  readonly endpointHealth: Locator;
  readonly endpointCreateCharge: Locator;
  readonly endpointListCharges: Locator;

  constructor(private readonly page: Page) {
    this.titulo               = page.locator('h1', { hasText: 'Documentação da API' });
    this.baseUrl              = page.locator('code', { hasText: 'https://api.brcpix.to' });
    this.endpointHealth       = page.locator('button').filter({ hasText: '/health' }).first();
    this.endpointCreateCharge = page.locator('button').filter({ hasText: 'POST' }).filter({ hasText: '/charges' }).first();
    this.endpointListCharges  = page.locator('button').filter({ hasText: '/charges?page' });
  }

  async abrir() { await this.page.goto(ROTAS.docs); }
}
