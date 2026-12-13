import { test as base, expect } from '@playwright/test';
import { credenciaisDe, temCredenciais, type Credenciais } from '../../core/config/credenciais';
import { bloquearEscritas } from '../../core/http/somenteLeitura';
import { compararTela, type OpcoesDeComparacao } from '../../core/visual/compararTela';
import { areasDinamicas } from './pages/componentes/areasDinamicas';
import { PERFIS_VERTICOS } from './produto';
import { CobrancasPage } from './pages/CobrancasPage';
import { ConciliacaoPage } from './pages/ConciliacaoPage';
import { DashboardPage } from './pages/DashboardPage';
import { EntradasPage } from './pages/EntradasPage';
import { LoginPage } from './pages/LoginPage';
import { PlanosPage } from './pages/PlanosPage';
import { SaidasPage } from './pages/SaidasPage';

type FixturesVerticos = {
  /** Conta do perfil do projeto (ADMIN no dev, ADMIN_PROD em produção), a mesma da sessão salva. */
  conta: Credenciais;
  /**
   * Conta para os testes que fazem login de novo (LOG-001, LOG-002): o
   * GERENTE_COBRANCA, se houver no .env. Na 1ª execução, logar de novo com a
   * conta ADMIN encerrou a sessão salva ("Sua sessão foi encerrada") e
   * derrubou os testes que rodaram depois.
   */
  contaDoLogin: Credenciais;
  /**
   * Compara a tela com a referência aprovada, sem derrubar o teste
   * (ver core/visual/compararTela.ts). Tabelas e gráficos já vão mascarados.
   */
  compararTela: (nome: string, opcoes?: OpcoesDeComparacao) => Promise<void>;
  /** Liga sozinho: no projeto somente leitura (produção), bloqueia toda escrita. */
  travaSomenteLeitura: void;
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
  conta: async ({}, use, info) =>
    use(credenciaisDe('verticos', (info.project.metadata?.perfil as string | undefined) ?? PERFIS_VERTICOS.admin)),
  contaDoLogin: async ({ conta }, use) =>
    use(
      temCredenciais('verticos', PERFIS_VERTICOS.gerenteCobranca)
        ? credenciaisDe('verticos', PERFIS_VERTICOS.gerenteCobranca)
        : conta,
    ),
  travaSomenteLeitura: [
    async ({ context }, use, info) => {
      if (info.project.metadata?.somenteLeitura) await bloquearEscritas(context, info);
      await use();
    },
    { auto: true },
  ],
  compararTela: async ({ page }, use) =>
    use((nome, opcoes = {}) =>
      compararTela(page, nome, { ...opcoes, mascarar: [...areasDinamicas(page), ...(opcoes.mascarar ?? [])] }),
    ),
  cobrancasPage: async ({ page }, use) => use(new CobrancasPage(page)),
  conciliacaoPage: async ({ page }, use) => use(new ConciliacaoPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  entradasPage: async ({ page }, use) => use(new EntradasPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  planosPage: async ({ page }, use) => use(new PlanosPage(page)),
  saidasPage: async ({ page }, use) => use(new SaidasPage(page)),
});

export { expect };
