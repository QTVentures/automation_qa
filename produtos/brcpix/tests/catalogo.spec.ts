import { test, expect } from '../fixtures';
import { CONTA_DE_TESTE } from '../data/contaDeTeste';

test.describe('Catálogo', { tag: ['@regressivo', '@brcpix', '@catalogo'] }, () => {
  test.beforeEach(async ({ catalogoPage }) => {
    await catalogoPage.abrir();
  });

  test('CT-CAT01 | Feliz — Título "Produtos" visível', async ({ catalogoPage }) => {
    await expect(catalogoPage.titulo).toBeVisible();
  });

  test('CT-CAT02 | Feliz — Link do catálogo público exibido', async ({ catalogoPage }) => {
    await expect(catalogoPage.linkCatalogo).toContainText(CONTA_DE_TESTE.dominioDoCatalogo);
  });

  test('CT-CAT03 | Feliz — Botão "Copiar" visível', async ({ catalogoPage }) => {
    await expect(catalogoPage.btnCopiarLink).toBeVisible();
  });

  test('CT-CAT04 | Feliz — Link "Visualizar" aponta para a URL pública', async ({ catalogoPage }) => {
    await expect(catalogoPage.btnVisualizarLink).toHaveAttribute('href', new RegExp(CONTA_DE_TESTE.dominioDoCatalogo));
  });

  test('CT-CAT05 | Feliz — Botão "Novo produto" visível', async ({ catalogoPage }) => {
    await expect(catalogoPage.btnNovoProduto).toBeVisible();
  });

  test('CT-CAT06 | Feliz — Tabela de produtos visível', async ({ catalogoPage }) => {
    await expect(catalogoPage.tabela).toBeVisible();
  });

  // Depende da conta de teste ter um produto ativo.
  test('CT-CAT07 | Feliz — Produto exibe badge "Ativo"', async ({ catalogoPage }) => {
    await expect(catalogoPage.badgeAtivo).toBeVisible();
  });
});
