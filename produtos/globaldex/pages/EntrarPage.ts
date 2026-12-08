import type { Locator, Page } from '@playwright/test';
import { campoPorTexto } from '../../../core/ui/campos';
import { TEXTOS } from '../textos';

const { login, rotas } = TEXTOS;

/** Tela "Entrar" (/signin). */
export class EntrarPage {
  readonly campoEmail: Locator;
  readonly campoSenha: Locator;
  readonly botaoEntrar: Locator;

  constructor(private readonly page: Page) {
    this.campoEmail = campoPorTexto(page, login.campoEmail);
    this.campoSenha = campoPorTexto(page, login.campoSenha);
    this.botaoEntrar = page.getByRole('button', { name: login.botaoEntrar, exact: true });
  }

  async abrir(): Promise<void> {
    await this.page.goto(rotas.entrar);
  }

  async entrarCom(email: string, senha: string): Promise<void> {
    await this.campoEmail.fill(email);
    await this.campoSenha.fill(senha);
    await this.botaoEntrar.click();
  }
}
