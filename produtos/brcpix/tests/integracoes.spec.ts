import { test, expect } from '../fixtures';

test.describe('Integrações', { tag: ['@regressivo', '@brcpix', '@integracoes'] }, () => {
  test.beforeEach(async ({ integracoesPage }) => {
    await integracoesPage.abrir();
  });

  test('CT-INT01 | Feliz — Título "Integrações" visível', async ({ integracoesPage }) => {
    await expect(integracoesPage.titulo).toBeVisible();
  });

  test('CT-INT02 | Feliz — Botão "Novo app" visível', async ({ integracoesPage }) => {
    await expect(integracoesPage.btnNovoApp).toBeVisible();
  });

  // Depende da conta de teste não ter apps.
  test('CT-INT03 | Feliz — Estado vazio exibe mensagem correta', async ({ integracoesPage }) => {
    await expect(integracoesPage.mensagemVazia).toBeVisible();
  });

  test('CT-INT04 | Feliz — "Novo app" abre o modal', async ({ integracoesPage, page }) => {
    await integracoesPage.abrirModalNovoApp();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});
