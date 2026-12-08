import { expect } from '@playwright/test';
import { salvarSessaoDosPerfis } from '../../core/auth/loginDosPerfis';
import { codigoTotp } from '../../core/auth/totp';
import { EntrarPage } from './pages/EntrarPage';
import { DoisFatoresPage } from './pages/DoisFatoresPage';
import { URL_DA_HOME } from './flows/sessao';
import { TEXTOS } from './textos';

const { rotas } = TEXTOS;

/** Login real no stage, com o código 2FA gerado de GLOBALDEX_<PERFIL>_TOTP_SECRET quando a conta pedir. */
salvarSessaoDosPerfis('globaldex', async (page, credenciais) => {
  const entrar = new EntrarPage(page);

  await entrar.abrir();
  await entrar.entrarCom(credenciais.email, credenciais.senha);
  const destinosDoLogin: readonly string[] = [rotas.home, rotas.doisFatores];
  await page.waitForURL((url) => destinosDoLogin.includes(url.pathname), { timeout: 20_000 });

  if (new URL(page.url()).pathname === rotas.doisFatores) {
    if (!credenciais.totpSecret) {
      throw new Error('Esta conta pede 2FA: preencha GLOBALDEX_<PERFIL>_TOTP_SECRET no .env.');
    }
    await new DoisFatoresPage(page).informarCodigo(codigoTotp(credenciais.totpSecret));
  }

  await expect(page).toHaveURL(URL_DA_HOME, { timeout: 20_000 });
});
