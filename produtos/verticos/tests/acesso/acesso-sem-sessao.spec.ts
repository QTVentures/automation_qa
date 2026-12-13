import { test, expect } from '../../fixtures';
import { SEM_SESSAO } from '../../../../core/auth/sessao';
import { ROTAS, URL_DO_LOGIN } from '../../rotas';

/**
 * Rotas protegidas sem login: todas levam à tela de login.
 * O plano não tem um caso só para "sem sessão"; estes testes ficam sob o
 * TRV-007 (acesso negado a módulo), na parte de quem não está autenticado.
 * A parte "logado sem permissão" do TRV-007 precisa de um usuário por perfil (próxima leva).
 */
const ROTAS_PROTEGIDAS = [
  ROTAS.dashboard,
  ROTAS.cobrancas,
  ROTAS.conciliacao,
  ROTAS.contasAReceber,
  ROTAS.entradas,
  ROTAS.saidas,
  ROTAS.planos,
  ROTAS.novoPrestador,
  ROTAS.dashboardDeRh,
  ROTAS.empresas,
  ROTAS.pessoas,
  ROTAS.usuarios,
] as const;

test.describe('Acesso sem login', { tag: ['@regressivo', '@verticos', '@seguranca', '@producao'] }, () => {
  test.use({ storageState: SEM_SESSAO });

  for (const rota of ROTAS_PROTEGIDAS) {
    test(`TRV-007 | Triste — ${rota} sem login leva ao login`, async ({ page, loginPage }) => {
      await page.goto(rota);
      await expect(loginPage.titulo).toBeVisible();
      await expect(page).toHaveURL(URL_DO_LOGIN);
    });
  }
});
