import { expect, type Locator, type Page } from '@playwright/test';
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

  /** Abre o login e espera o formulário aparecer. */
  async abrir(): Promise<void> {
    await this.page.goto(ROTAS.login);
    await this.titulo.waitFor();
  }

  /**
   * Preenche e-mail e senha e garante que os valores ficaram nos campos.
   * Na 1ª execução no v2-dev o app limpou os campos ao terminar de carregar,
   * e o "Entrar" foi enviado vazio; por isso preenche de novo se precisar.
   * Só confere que não estão vazios, para a senha nunca aparecer no log.
   */
  async preencher(email: string, senha: string): Promise<void> {
    await expect(async () => {
      await this.campoEmail.fill(email);
      await this.campoSenha.fill(senha);
      await expect(this.campoEmail).not.toHaveValue('', { timeout: 1_000 });
      await expect(this.campoSenha).not.toHaveValue('', { timeout: 1_000 });
    }).toPass({ timeout: 15_000 });
  }

  async entrarCom(email: string, senha: string): Promise<void> {
    await this.preencher(email, senha);
    await this.botaoEntrar.click();
  }

  /**
   * Conta com mais de um workspace cai em "Selecione o workspace" depois do
   * login. Entra no primeiro da lista (o "Padrão"). Sem essa tela, não faz nada.
   */
  async escolherWorkspaceSeAparecer(): Promise<void> {
    const titulo = this.page.getByRole('heading', { name: login.tituloWorkspace });
    const apareceu = await titulo.waitFor({ timeout: 5_000 }).then(() => true, () => false);
    if (apareceu) await this.page.getByRole('main').getByRole('button').first().click();
  }

  mensagem(texto: string): Locator {
    return this.page.getByText(texto);
  }
}
