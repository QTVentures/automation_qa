import { test, expect } from '../fixtures';
import { CONTA_DE_TESTE } from '../data/contaDeTeste';

test.describe('Contas e Carteira', { tag: ['@regressivo', '@brcpix', '@contas'] }, () => {
  test.describe('Contas', () => {
    test.beforeEach(async ({ contasCarteiraPage }) => {
      await contasCarteiraPage.abrirContas();
    });

    test('CT-CNT01 | Feliz — Título "Contas" visível', async ({ contasCarteiraPage }) => {
      await expect(contasCarteiraPage.tituloContas).toBeVisible();
    });

    test('CT-CNT02 | Feliz — Botão "Nova conta" visível', async ({ contasCarteiraPage }) => {
      await expect(contasCarteiraPage.btnNovaConta).toBeVisible();
    });

    // Depende da conta de teste não ter subcontas.
    test('CT-CNT03 | Feliz — Estado vazio exibe mensagem correta', async ({ contasCarteiraPage }) => {
      await expect(contasCarteiraPage.mensagemVaziaContas).toBeVisible();
    });
  });

  test.describe('Carteira', () => {
    test.beforeEach(async ({ contasCarteiraPage }) => {
      await contasCarteiraPage.abrirCarteira();
    });

    test('CT-CAR01 | Feliz — Título "Minha Carteira" visível', async ({ contasCarteiraPage }) => {
      await expect(contasCarteiraPage.tituloCarteira).toBeVisible();
    });

    test('CT-CAR02 | Feliz — Botão "Adicionar à carteira" visível', async ({ contasCarteiraPage }) => {
      await expect(contasCarteiraPage.btnAdicionarCarteira).toBeVisible();
    });

    test('CT-CAR03 | Feliz — Tabela de carteira visível', async ({ contasCarteiraPage }) => {
      await expect(contasCarteiraPage.tabelaCarteira).toBeVisible();
    });

    test('CT-CAR04 | Feliz — Badge PIX exibido', async ({ contasCarteiraPage }) => {
      await expect(contasCarteiraPage.badgePIX).toBeVisible();
    });

    test('CT-CAR05 | Feliz — Badge "Padrão" exibido na chave principal', async ({ contasCarteiraPage }) => {
      await expect(contasCarteiraPage.badgePadrao).toBeVisible();
    });

    test('CT-CAR06 | Feliz — CNPJ da chave PIX exibido', async ({ contasCarteiraPage }) => {
      await expect(contasCarteiraPage.chavePIXValor).toContainText(CONTA_DE_TESTE.cnpjDaChavePix);
    });
  });
});
