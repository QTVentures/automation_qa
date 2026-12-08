import { test, expect } from '../fixtures';

test.describe('Documentação da API', { tag: ['@regressivo', '@brcpix', '@docs'] }, () => {
  test.beforeEach(async ({ documentacaoPage }) => {
    await documentacaoPage.abrir();
  });

  test('CT-DOC01 | Feliz — Título "Documentação da API" visível', async ({ documentacaoPage }) => {
    await expect(documentacaoPage.titulo).toBeVisible();
  });

  test('CT-DOC02 | Feliz — Base URL da API exibida', async ({ documentacaoPage }) => {
    await expect(documentacaoPage.baseUrl).toBeVisible();
  });

  test('CT-DOC03 | Feliz — Endpoint GET /health listado', async ({ documentacaoPage }) => {
    await expect(documentacaoPage.endpointHealth).toBeVisible();
  });

  test('CT-DOC04 | Feliz — Endpoint POST /charges listado', async ({ documentacaoPage }) => {
    await expect(documentacaoPage.endpointCreateCharge).toBeVisible();
  });

  test('CT-DOC05 | Feliz — Endpoint GET /charges listado', async ({ documentacaoPage }) => {
    await expect(documentacaoPage.endpointListCharges).toBeVisible();
  });
  // CT-DOC06 (página pública sem login) está em acesso-sem-sessao.spec.ts.
});
