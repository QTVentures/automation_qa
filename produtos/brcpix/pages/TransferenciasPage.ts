import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';

export class TransferenciasPage {
  readonly titulo: Locator;
  readonly btnRealBrasileiro: Locator;
  readonly btnLiquidNetwork: Locator;
  readonly saldoDisponivel: Locator;
  readonly btnTransferirBRL: Locator;
  readonly btnConverter: Locator;
  readonly btnAtualizarSaldo: Locator;

  constructor(private readonly page: Page) {
    this.titulo            = page.locator('h1', { hasText: 'Transferências' });
    this.btnRealBrasileiro = page.locator('button', { hasText: 'Real Brasileiro' });
    this.btnLiquidNetwork  = page.locator('button', { hasText: 'Liquid Network' });
    this.saldoDisponivel   = page.locator('p.font-mono.text-3xl');
    this.btnTransferirBRL  = page.locator('button', { hasText: 'Transferir BRL via PIX' });
    this.btnConverter      = page.locator('button', { hasText: 'Converter' });
    this.btnAtualizarSaldo = page.locator('button[aria-label*="Atualizar saldo"]');
  }

  async abrir() { await this.page.goto(ROTAS.saques); }
}
