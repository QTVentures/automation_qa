import { test, expect } from '../fixtures';

test.describe('Cobranças', { tag: ['@regressivo', '@brcpix', '@cobrancas'] }, () => {
  test.beforeEach(async ({ cobrancasPage }) => {
    await cobrancasPage.abrir();
  });

  test('CT-CB01 | Feliz — Título "Cobranças" visível', async ({ cobrancasPage }) => {
    await expect(cobrancasPage.titulo).toBeVisible();
  });

  test('CT-CB02 | Feliz — Botão "Nova cobrança" visível', async ({ cobrancasPage }) => {
    await expect(cobrancasPage.btnNovaCobranca).toBeVisible();
  });

  test('CT-CB03 | Feliz — Filtro de Status visível', async ({ cobrancasPage }) => {
    await expect(cobrancasPage.filtroStatus).toBeVisible();
  });

  test('CT-CB04 | Feliz — Filtro de Período visível', async ({ cobrancasPage }) => {
    await expect(cobrancasPage.filtroPeriodo).toBeVisible();
  });

  test('CT-CB05 | Feliz — Tabela de cobranças visível', async ({ cobrancasPage }) => {
    await expect(cobrancasPage.tabela).toBeVisible();
  });

  test('CT-CB06 | Feliz — Paginação exibe contagem', async ({ cobrancasPage }) => {
    await expect(cobrancasPage.infoPaginacao).toBeVisible();
  });

  test('CT-CB07 | Feliz — "Nova cobrança" abre o modal', async ({ cobrancasPage, page }) => {
    await cobrancasPage.abrirNovaCobranca();
    await expect(page.getByRole('dialog').or(page.getByText('Escolha a moeda')).first()).toBeVisible();
  });
});
