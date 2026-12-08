import { test as base, expect } from '@playwright/test';
import { credenciaisDe, type Credenciais } from '../../core/config/credenciais';
import { PERFIS_VERTICOS } from './produto';
import { CobrancasPage } from './pages/CobrancasPage';
import { ConciliacaoPage } from './pages/ConciliacaoPage';
import { DashboardPage } from './pages/DashboardPage';
import { EntradasPage } from './pages/EntradasPage';
import { LoginPage } from './pages/LoginPage';
import { PlanosPage } from './pages/PlanosPage';
import { SaidasPage } from './pages/SaidasPage';

type FixturesVerticos = {
  /** Conta de teste do .env (VERTICOS_PADRAO_*), a mesma da sessão salva. */
  conta: Credenciais;
  cobrancasPage: CobrancasPage;
  conciliacaoPage: ConciliacaoPage;
  dashboardPage: DashboardPage;
  entradasPage: EntradasPage;
  loginPage: LoginPage;
  planosPage: PlanosPage;
  saidasPage: SaidasPage;
};

/** Specs da Verticos: já começam logadas (sessão do projeto) e recebem as páginas prontas. */
export const test = base.extend<FixturesVerticos>({
  conta: async ({}, use) => use(credenciaisDe('verticos', PERFIS_VERTICOS.admin)),
  cobrancasPage: async ({ page }, use) => use(new CobrancasPage(page)),
  conciliacaoPage: async ({ page }, use) => use(new ConciliacaoPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  entradasPage: async ({ page }, use) => use(new EntradasPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  planosPage: async ({ page }, use) => use(new PlanosPage(page)),
  saidasPage: async ({ page }, use) => use(new SaidasPage(page)),
});

export { expect };
