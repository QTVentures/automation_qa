import { test, expect } from '../fixtures';

test.describe('Histórico de Transações', { tag: ['@regressivo', '@brcpix', '@historico'] }, () => {
  test.beforeEach(async ({ historicoPage }) => {
    await historicoPage.abrir();
  });

  test('CT-H01 | Feliz — Título "Transações" visível', async ({ historicoPage }) => {
    await expect(historicoPage.titulo).toBeVisible();
  });

  test('CT-H02 | Feliz — Filtro "Todos" ativo por padrão', async ({ historicoPage }) => {
    await expect(historicoPage.filtreTodos).toHaveAttribute('aria-pressed', 'true');
  });

  test('CT-H03 | Feliz — Filtros Pendente, Concluído e Falhou visíveis', async ({ historicoPage }) => {
    await expect(historicoPage.filtroPendente).toBeVisible();
    await expect(historicoPage.filtroConcluido).toBeVisible();
    await expect(historicoPage.filtroFalhou).toBeVisible();
  });

  test('CT-H04 | Feliz — Tabela de transações visível', async ({ historicoPage }) => {
    await expect(historicoPage.tabela).toBeVisible();
  });

  test('CT-H05 | Feliz — Clicar "Concluído" ativa o botão', async ({ historicoPage }) => {
    await historicoPage.filtroConcluido.click();
    await expect(historicoPage.filtroConcluido).toHaveAttribute('aria-pressed', 'true');
  });

  test('CT-H06 | Feliz — Paginação visível', async ({ historicoPage }) => {
    await expect(historicoPage.infoPaginacao).toBeVisible();
  });
});
