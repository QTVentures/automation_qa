import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';

export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitBtn: Locator;
  readonly errorMsg: Locator;

  constructor(private readonly page: Page) {
    this.emailInput    = page.locator('#login-email');
    this.passwordInput = page.locator('#login-password');
    this.submitBtn     = page.locator('button[type="submit"]');
    this.errorMsg      = page.locator('[role="alert"]').or(page.locator('.text-destructive')).first();
  }

  async abrir() { await this.page.goto(ROTAS.entrar); }

  async preencher(email: string, senha: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(senha);
  }

  async entrarCom(email: string, senha: string) {
    await this.preencher(email, senha);
    await this.submitBtn.click();
  }
}
