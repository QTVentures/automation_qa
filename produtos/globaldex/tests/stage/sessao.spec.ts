import { testComPaginas as test, expect } from '../../fixtures';
import { SEM_SESSAO } from '../../../../core/auth/sessao';
import { URL_DA_HOME } from '../../flows/sessao';
import { TEXTOS } from '../../textos';

const { rotas, login } = TEXTOS;
const URL_DO_ENTRAR = new RegExp(`${rotas.entrar}$`);

/**
 * Fumaça no stage com a conta real do .env (GLOBALDEX_PADRAO_*).
 * Só leitura: nada aqui move dinheiro.
 */
test.describe('Stage · sessão', { tag: ['@stage', '@smoke', '@globaldex'] }, () => {
  test('LOG-001 (stage): conta de teste logada abre a Home sem pedir login', async ({ page }) => {
    await page.goto(rotas.home);

    await expect(page).toHaveURL(URL_DA_HOME);
    await expect(page.getByRole('button', { name: login.botaoEntrar, exact: true })).toHaveCount(0);
  });

  test.describe('sem sessão', () => {
    test.use({ storageState: SEM_SESSAO });

    for (const rota of [rotas.home, rotas.enviarPix]) {
      test(`TRV-005 (stage): ${rota} sem login leva ao Entrar ou ao onboarding`, async ({ page }) => {
        await page.goto(rota);
        await expect(page).toHaveURL(new RegExp(`(${URL_DO_ENTRAR.source})|(${rotas.onboarding}$)`));
      });
    }
  });
});
