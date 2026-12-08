import { test, expect } from '../fixtures';
import { SEM_SESSAO } from '../../../core/auth/sessao';
import { ROTAS, URL_DO_ENTRAR } from '../rotas';

/**
 * Rotas do painel sem login: todas levam ao /entrar.
 * Junta os casos "Triste — Acesso sem auth" que antes se repetiam em cada spec.
 */
const ROTAS_PROTEGIDAS = [
  { caso: 'CT-P06', rota: ROTAS.painel },
  { caso: 'CT-S07', rota: ROTAS.swap },
  { caso: 'CT-T09', rota: ROTAS.saques },
  { caso: 'CT-CB08', rota: ROTAS.cobrancas },
  { caso: 'CT-H07', rota: ROTAS.transacoes },
  { caso: 'CT-CL07', rota: ROTAS.clientes },
  { caso: 'CT-CAT08', rota: ROTAS.catalogo },
  { caso: 'CT-CHK09', rota: ROTAS.checkout },
  { caso: 'CT-COM07', rota: ROTAS.comissoes },
  { caso: 'CT-IND07', rota: ROTAS.indicacoes },
  { caso: 'CT-CNT04', rota: ROTAS.contas },
  { caso: 'CT-CAR07', rota: ROTAS.carteira },
  { caso: 'CT-INT05', rota: ROTAS.integracoes },
  { caso: 'CT-BOT06', rota: ROTAS.botsTelegram },
] as const;

test.describe('Acesso sem login', { tag: ['@regressivo', '@brcpix', '@seguranca'] }, () => {
  test.use({ storageState: SEM_SESSAO });

  for (const { caso, rota } of ROTAS_PROTEGIDAS) {
    test(`${caso} | Triste — ${rota} sem login redireciona para /entrar`, async ({ page }) => {
      await page.goto(rota);
      await expect(page).toHaveURL(URL_DO_ENTRAR);
    });
  }

  test('CT-DOC06 | Feliz — /docs é pública e abre sem login', async ({ page, documentacaoPage }) => {
    await documentacaoPage.abrir();
    await expect(page).not.toHaveURL(URL_DO_ENTRAR);
    await expect(documentacaoPage.titulo).toBeVisible();
  });
});
