import { expect } from '@playwright/test';
import { salvarSessaoDosPerfis } from '../../core/auth/loginDosPerfis';
import { LoginPage } from './pages/LoginPage';
import { ROTAS } from './rotas';

salvarSessaoDosPerfis('brcpix', async (page, credenciais) => {
  const login = new LoginPage(page);
  await login.abrir();
  await login.entrarCom(credenciais.email, credenciais.senha);
  await expect(page).toHaveURL(new RegExp(`${ROTAS.painel}$`), { timeout: 20_000 });
});
