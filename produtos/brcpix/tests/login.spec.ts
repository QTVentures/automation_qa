import { test, expect } from '../fixtures';
import { SEM_SESSAO } from '../../../core/auth/sessao';
import { URL_DO_ENTRAR } from '../rotas';

test.describe('Login', { tag: ['@regressivo', '@brcpix', '@login'] }, () => {
  test.use({ storageState: SEM_SESSAO });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.abrir();
  });

  test('CT-L01 | Feliz — Campos de e-mail e senha visíveis', async ({ loginPage }) => {
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.submitBtn).toBeVisible();
  });

  test('CT-L02 | Feliz — Campos aceitam digitação', async ({ loginPage, conta }) => {
    await loginPage.preencher(conta.email, conta.senha);
    await expect(loginPage.emailInput).toHaveValue(conta.email);
  });

  test('CT-L03 | Feliz — Login válido redireciona para o painel', { tag: '@smoke' }, async ({ loginPage, conta, page }) => {
    await loginPage.entrarCom(conta.email, conta.senha);
    await expect(page).not.toHaveURL(URL_DO_ENTRAR, { timeout: 20_000 });
  });

  test('CT-L04 | Triste — Senha errada exibe erro e continua no /entrar', async ({ loginPage, conta, page }) => {
    await loginPage.entrarCom(conta.email, 'senha-errada-de-teste');
    await expect(loginPage.errorMsg).toBeVisible();
    await expect(page).toHaveURL(URL_DO_ENTRAR);
  });

  test('CT-L05 | Triste — Campos vazios não navegam', async ({ loginPage, page }) => {
    await loginPage.submitBtn.click();
    await expect(page).toHaveURL(URL_DO_ENTRAR);
  });
});
