import { test as base, expect } from '@playwright/test';
import { ApiMock } from '../../core/http/ApiMock';
import { SEM_SESSAO } from '../../core/auth/sessao';
import { RegistroDeRede } from '../../core/diagnostico/RegistroDeRede';
import { BackendSimulado } from './api/BackendSimulado';
import { GLOBALDEX_API_URL } from './produto';
import { TEXTOS } from './textos';
import { EntrarPage } from './pages/EntrarPage';
import { DoisFatoresPage } from './pages/DoisFatoresPage';
import { EnviarPixPage } from './pages/pix/EnviarPixPage';
import { ValorPixPage } from './pages/pix/ValorPixPage';
import { RevisaoPixPage } from './pages/pix/RevisaoPixPage';
import { ResultadoPixPage } from './pages/pix/ResultadoPixPage';
import { CopiaEColaPage } from './pages/pix/CopiaEColaPage';
import { PagarPorArrobaPage } from './pages/pix/PagarPorArrobaPage';
import { PagarBoletoPage } from './pages/boleto/PagarBoletoPage';
import { RevisaoBoletoPage } from './pages/boleto/RevisaoBoletoPage';
import { HomePage } from './pages/HomePage';
import { ExtratoPage } from './pages/extrato/ExtratoPage';
import { ComprovantePage } from './pages/extrato/ComprovantePage';
import { PerfilPage } from './pages/conta/PerfilPage';
import { CobrancaPixPage } from './pages/receber/CobrancaPixPage';
import { EstornoPage } from './pages/devolucao/EstornoPage';
import { EncerramentoPage } from './pages/encerramento/EncerramentoPage';

type FixturesGlobaldex = {
  api: ApiMock;
  backend: BackendSimulado;
  entrarPage: EntrarPage;
  doisFatoresPage: DoisFatoresPage;
  enviarPixPage: EnviarPixPage;
  valorPixPage: ValorPixPage;
  revisaoPixPage: RevisaoPixPage;
  resultadoPixPage: ResultadoPixPage;
  copiaEColaPage: CopiaEColaPage;
  pagarPorArrobaPage: PagarPorArrobaPage;
  pagarBoletoPage: PagarBoletoPage;
  revisaoBoletoPage: RevisaoBoletoPage;
  homePage: HomePage;
  extratoPage: ExtratoPage;
  comprovantePage: ComprovantePage;
  perfilPage: PerfilPage;
  cobrancaPixPage: CobrancaPixPage;
  estornoPage: EstornoPage;
  encerramentoPage: EncerramentoPage;
};

/** Páginas da GlobalDex, comuns às suítes "mock" e "stage". */
export const testComPaginas = base.extend<Omit<FixturesGlobaldex, 'api' | 'backend'>>({
  // O tutorial de boas-vindas ("Pular tutorial") pode aparecer sobre qualquer
  // tela depois do login: o Playwright o fecha sempre que ele atrapalhar uma ação.
  page: async ({ page }, use) => {
    await page.addLocatorHandler(page.getByRole('button', { name: TEXTOS.tutorial.pular }), (botao) => botao.click());
    await use(page);
  },
  entrarPage: async ({ page }, use) => use(new EntrarPage(page)),
  doisFatoresPage: async ({ page }, use) => use(new DoisFatoresPage(page)),
  enviarPixPage: async ({ page }, use) => use(new EnviarPixPage(page)),
  valorPixPage: async ({ page }, use) => use(new ValorPixPage(page)),
  revisaoPixPage: async ({ page }, use) => use(new RevisaoPixPage(page)),
  resultadoPixPage: async ({ page }, use) => use(new ResultadoPixPage(page)),
  copiaEColaPage: async ({ page }, use) => use(new CopiaEColaPage(page)),
  pagarPorArrobaPage: async ({ page }, use) => use(new PagarPorArrobaPage(page)),
  pagarBoletoPage: async ({ page }, use) => use(new PagarBoletoPage(page)),
  revisaoBoletoPage: async ({ page }, use) => use(new RevisaoBoletoPage(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  extratoPage: async ({ page }, use) => use(new ExtratoPage(page)),
  comprovantePage: async ({ page }, use) => use(new ComprovantePage(page)),
  perfilPage: async ({ page }, use) => use(new PerfilPage(page)),
  cobrancaPixPage: async ({ page }, use) => use(new CobrancaPixPage(page)),
  estornoPage: async ({ page }, use) => use(new EstornoPage(page)),
  encerramentoPage: async ({ page }, use) => use(new EncerramentoPage(page)),
});

/**
 * Specs com o back simulado: cada teste começa sem sessão, recebe o back
 * simulado e as páginas prontas. Ao final, falha se o front chamou algum
 * endpoint que o teste não simulou (só quando GLOBALDEX_API_URL está definido).
 */
export const test = testComPaginas.extend<Pick<FixturesGlobaldex, 'api' | 'backend'>>({
  storageState: async ({}, use) => use(SEM_SESSAO),
  api: async ({ page }, use, info) => {
    const registro = new RegistroDeRede(page);
    const api = new ApiMock(page, GLOBALDEX_API_URL);
    await api.iniciar();
    await use(api);
    await registro.salvarSeFalhou(info);
    expect(api.chamadasNaoSimuladas, 'Chamadas de API que o teste não simulou').toEqual([]);
  },
  backend: async ({ api }, use) => {
    const backend = new BackendSimulado(api);
    await backend.aplicativoNoAr();
    await use(backend);
  },
});

export { expect };
