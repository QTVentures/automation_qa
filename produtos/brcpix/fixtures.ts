import { test as base, expect } from '@playwright/test';
import { credenciaisDe, type Credenciais } from '../../core/config/credenciais';
import { BotsTelegramPage } from './pages/BotsTelegramPage';
import { CadastroPage } from './pages/CadastroPage';
import { CatalogoPage } from './pages/CatalogoPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ClientesPage } from './pages/ClientesPage';
import { CobrancasPage } from './pages/CobrancasPage';
import { ComissoesPage } from './pages/ComissoesPage';
import { ContasCarteiraPage } from './pages/ContasCarteiraPage';
import { DocumentacaoPage } from './pages/DocumentacaoPage';
import { HistoricoPage } from './pages/HistoricoPage';
import { IntegracoesPage } from './pages/IntegracoesPage';
import { LoginPage } from './pages/LoginPage';
import { PainelPage } from './pages/PainelPage';
import { PerfilPage } from './pages/PerfilPage';
import { SwapPage } from './pages/SwapPage';
import { TransferenciasPage } from './pages/TransferenciasPage';

type FixturesBrcpix = {
  /** Conta de teste do .env (BRCPIX_PADRAO_*), a mesma da sessão salva. */
  conta: Credenciais;
  botsTelegramPage: BotsTelegramPage;
  cadastroPage: CadastroPage;
  catalogoPage: CatalogoPage;
  checkoutPage: CheckoutPage;
  clientesPage: ClientesPage;
  cobrancasPage: CobrancasPage;
  comissoesPage: ComissoesPage;
  contasCarteiraPage: ContasCarteiraPage;
  documentacaoPage: DocumentacaoPage;
  historicoPage: HistoricoPage;
  integracoesPage: IntegracoesPage;
  loginPage: LoginPage;
  painelPage: PainelPage;
  perfilPage: PerfilPage;
  swapPage: SwapPage;
  transferenciasPage: TransferenciasPage;
};

/** Specs do BrcPix: já começam logadas (sessão do projeto) e recebem as páginas prontas. */
export const test = base.extend<FixturesBrcpix>({
  conta: async ({}, use) => use(credenciaisDe('brcpix')),
  botsTelegramPage: async ({ page }, use) => use(new BotsTelegramPage(page)),
  cadastroPage: async ({ page }, use) => use(new CadastroPage(page)),
  catalogoPage: async ({ page }, use) => use(new CatalogoPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  clientesPage: async ({ page }, use) => use(new ClientesPage(page)),
  cobrancasPage: async ({ page }, use) => use(new CobrancasPage(page)),
  comissoesPage: async ({ page }, use) => use(new ComissoesPage(page)),
  contasCarteiraPage: async ({ page }, use) => use(new ContasCarteiraPage(page)),
  documentacaoPage: async ({ page }, use) => use(new DocumentacaoPage(page)),
  historicoPage: async ({ page }, use) => use(new HistoricoPage(page)),
  integracoesPage: async ({ page }, use) => use(new IntegracoesPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  painelPage: async ({ page }, use) => use(new PainelPage(page)),
  perfilPage: async ({ page }, use) => use(new PerfilPage(page)),
  swapPage: async ({ page }, use) => use(new SwapPage(page)),
  transferenciasPage: async ({ page }, use) => use(new TransferenciasPage(page)),
});

export { expect };
