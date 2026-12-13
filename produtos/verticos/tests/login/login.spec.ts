import { test, expect } from '../../fixtures';
import { SEM_SESSAO } from '../../../../core/auth/sessao';
import { URL_DO_DASHBOARD, URL_DO_LOGIN } from '../../rotas';
import { TEXTOS } from '../../textos';

const { login, dashboard } = TEXTOS;

/** Login e acesso (plano: LOG-001 a LOG-003; VTC-01; QTV-1761, QTV-1765, QTV-2015). */
test.describe('Login', { tag: ['@regressivo', '@verticos', '@login'] }, () => {
  test.use({ storageState: SEM_SESSAO });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.abrir();
    await expect(loginPage.titulo).toBeVisible();
  });

  test('LOG-001 | Feliz — Login com credenciais válidas leva ao Dashboard', { tag: '@smoke' }, async ({ loginPage, contaDoLogin, page }) => {
    await loginPage.entrarCom(contaDoLogin.email, contaDoLogin.senha);
    await expect(page).not.toHaveURL(URL_DO_LOGIN, { timeout: 20_000 });
    // Conta com mais de um workspace passa antes por "Selecione o workspace".
    await loginPage.escolherWorkspaceSeAparecer();
    await expect(page).toHaveURL(URL_DO_DASHBOARD, { timeout: 20_000 });
    await expect(page.getByRole('heading', { name: dashboard.titulo, exact: true }).first()).toBeVisible();
  });

  test('LOG-002 | Triste — Senha incorreta mostra erro genérico e continua no login', async ({ loginPage, contaDoLogin, page }) => {
    await loginPage.entrarCom(contaDoLogin.email, 'senha-errada-de-teste');
    // Texto do Figma (QTV-2014): conferir no app. A regra do QTV-1761 pede erro que não diga qual campo errou.
    await expect(loginPage.mensagem(login.credenciaisInvalidas)).toBeVisible();
    await expect(page).toHaveURL(URL_DO_LOGIN);
  });

  test('LOG-003 | Triste — Campos vazios mostram as validações e não entram', { tag: '@producao' }, async ({ loginPage, page, compararTela }) => {
    await loginPage.botaoEntrar.click();
    // Textos do Figma (QTV-2014): conferir no app.
    await expect(loginPage.mensagem(login.informeEmail)).toBeVisible();
    await expect(loginPage.mensagem(login.informeSenha)).toBeVisible();
    await expect(page).toHaveURL(URL_DO_LOGIN);
    await compararTela('login-campos-vazios');
  });
});
