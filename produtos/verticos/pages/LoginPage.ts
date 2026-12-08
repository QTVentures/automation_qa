import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';
import { TEXTOS } from '../textos';

const { login } = TEXTOS;

/** Tela de login (/login). Textos do QTV-1761, QTV-2014 e QTV-2231. */
export class LoginPage {
  readonly titulo: Locator;
  readonly campoEmail: Locator;
  readonly campoSenha: Locator;
  readonly botaoEntrar: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByRole('heading', { name: login.titulo });
    this.campoEmail = page
      .getByLabel(new RegExp(`^${login.campoEmail}\\s*\\*?$`))
      .or(page.getByPlaceholder(login.placeholderEmail))
      .first();
    // Âncora no fim para não pegar o botão de mostrar/ocultar senha.
    this.campoSenha = page.getByLabel(new RegExp(`^${login.campoSenha}\\s*\\*?$`)).first();
    // exact: true para não confundir com "Entrar com passkey".
    this.botaoEntrar = page.getByRole('button', { name: login.botaoEntrar, exact: true });
  }

  async abrir(): Promise<void> {
    await this.page.goto(ROTAS.login);
  }

  async preencher(email: string, senha: string): Promise<void> {
    await this.campoEmail.fill(email);
    await this.campoSenha.fill(senha);
  }

  async entrarCom(email: string, senha: string): Promise<void> {
    await this.preencher(email, senha);
    await this.botaoEntrar.click();
  }

  mensagem(texto: string): Locator {
    return this.page.getByText(texto);
  }
}
