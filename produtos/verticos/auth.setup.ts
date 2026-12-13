import { expect } from '@playwright/test';
import { salvarSessaoDosPerfis } from '../../core/auth/loginDosPerfis';
import { codigoTotp } from '../../core/auth/totp';
import { LoginPage } from './pages/LoginPage';
import { URL_DO_DASHBOARD, URL_DO_LOGIN } from './rotas';

/**
 * Login real no v2-dev com a conta do .env. Depois do login o app leva ao
 * Dashboard (QTV-2015). Se a conta pedir 2FA, o código sai de
 * VERTICOS_<PERFIL>_TOTP_SECRET (opcional).
 */
salvarSessaoDosPerfis('verticos', async (page, credenciais) => {
  const login = new LoginPage(page);
  await login.abrir();
  await login.entrarCom(credenciais.email, credenciais.senha);
  await expect(page).not.toHaveURL(URL_DO_LOGIN, { timeout: 20_000 });
  await login.escolherWorkspaceSeAparecer();

  if (!URL_DO_DASHBOARD.test(page.url()) && credenciais.totpSecret) {
    // Pendência: a tela de 2FA da Verticos não foi vista; conferir no app o campo do código.
    await page.getByRole('textbox').first().fill(codigoTotp(credenciais.totpSecret));
    await page.keyboard.press('Enter');
  }

  await expect(page).toHaveURL(URL_DO_DASHBOARD, { timeout: 20_000 });
});
