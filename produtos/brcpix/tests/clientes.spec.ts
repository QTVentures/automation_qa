import { test, expect } from '../fixtures';

test.describe('Clientes', { tag: ['@regressivo', '@brcpix', '@clientes'] }, () => {
  test.beforeEach(async ({ clientesPage }) => {
    await clientesPage.abrir();
  });

  test('CT-CL01 | Feliz — Título "Clientes" visível', async ({ clientesPage }) => {
    await expect(clientesPage.titulo).toBeVisible();
  });

  test('CT-CL02 | Feliz — Botão "Adicionar cliente" visível', async ({ clientesPage }) => {
    await expect(clientesPage.btnAdicionarCliente).toBeVisible();
  });

  test('CT-CL03 | Feliz — Campo busca com placeholder correto', async ({ clientesPage }) => {
    await expect(clientesPage.campoBusca).toHaveAttribute('placeholder', 'Nome, e-mail ou documento…');
  });

  test('CT-CL04 | Feliz — Campo busca aceita texto', async ({ clientesPage }) => {
    await clientesPage.buscarCliente('João');
    await expect(clientesPage.campoBusca).toHaveValue('João');
  });

  test('CT-CL05 | Feliz — Filtros Período e Mais filtros visíveis', async ({ clientesPage }) => {
    await expect(clientesPage.filtroPeriodo).toBeVisible();
    await expect(clientesPage.filtroMaisFiltros).toBeVisible();
  });

  // Depende da conta de teste não ter clientes cadastrados.
  test('CT-CL06 | Feliz — Estado vazio exibe mensagem correta', async ({ clientesPage }) => {
    await expect(clientesPage.mensagemVazia).toBeVisible();
  });
});
