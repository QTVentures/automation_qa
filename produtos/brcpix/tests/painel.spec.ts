import { test, expect } from '../fixtures';
import { ROTAS } from '../rotas';

test.describe('Painel — Visão Geral', { tag: ['@regressivo', '@brcpix', '@painel'] }, () => {
  test.beforeEach(async ({ painelPage }) => {
    await painelPage.abrir();
  });

  test('CT-P01 | Feliz — Painel carrega após login', { tag: '@smoke' }, async ({ page }) => {
    await expect(page).toHaveURL(new RegExp(ROTAS.painel));
  });

  test('CT-P02 | Feliz — Links de navegação existem no DOM', async ({ painelPage }) => {
    for (const link of [painelPage.navTrocar, painelPage.navEnviar, painelPage.navReceber, painelPage.navHistorico]) {
      await expect(link).toBeAttached();
    }
  });

  const LINKS = [
    { caso: 'CT-P03', nome: 'Trocar', rota: ROTAS.swap, link: 'navTrocar' },
    { caso: 'CT-P04', nome: 'Receber', rota: ROTAS.cobrancas, link: 'navReceber' },
    { caso: 'CT-P05', nome: 'Enviar', rota: ROTAS.saques, link: 'navEnviar' },
  ] as const;

  for (const { caso, nome, rota, link } of LINKS) {
    test(`${caso} | Feliz — Link ${nome} aponta para ${rota}`, async ({ painelPage }) => {
      await expect(painelPage[link]).toHaveAttribute('href', rota);
    });
  }
});
