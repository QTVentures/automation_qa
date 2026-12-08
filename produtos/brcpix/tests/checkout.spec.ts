import { test, expect } from '../fixtures';
import { CONTA_DE_TESTE } from '../data/contaDeTeste';

test.describe('Checkout', { tag: ['@regressivo', '@brcpix', '@checkout'] }, () => {
  test.beforeEach(async ({ checkoutPage }) => {
    await checkoutPage.abrir();
  });

  test('CT-CHK01 | Feliz — Título "Checkout" visível', async ({ checkoutPage }) => {
    await expect(checkoutPage.titulo).toBeVisible();
  });

  test('CT-CHK02 | Feliz — Link de checkout exibido', async ({ checkoutPage }) => {
    await expect(checkoutPage.linkCheckout).toContainText(CONTA_DE_TESTE.dominioDoCheckout);
  });

  test('CT-CHK03 | Feliz — Botão "Copiar" visível', async ({ checkoutPage }) => {
    await expect(checkoutPage.btnCopiarLink).toBeVisible();
  });

  test('CT-CHK04 | Feliz — Switch "Ativar checkout" está ativo', async ({ checkoutPage }) => {
    await expect(checkoutPage.switchAtivarCheckout).toHaveAttribute('aria-checked', 'true');
  });

  test('CT-CHK05 | Feliz — Switches de campos do cliente visíveis', async ({ checkoutPage }) => {
    for (const campo of [
      checkoutPage.switchCampoNome,
      checkoutPage.switchCampoEmail,
      checkoutPage.switchCampoDocumento,
      checkoutPage.switchCampoTelefone,
    ]) {
      await expect(campo).toBeVisible();
    }
  });

  test('CT-CHK06 | Feliz — Seletor de rede exibe a rede padrão', async ({ checkoutPage }) => {
    await expect(checkoutPage.seletorRede).toContainText(CONTA_DE_TESTE.redePadraoDoCheckout);
  });

  test('CT-CHK07 | Feliz — Campo endereço USDT aceita entrada', async ({ checkoutPage }) => {
    const endereco = '0x1234567890abcdef';
    await checkoutPage.inputEnderecoUSDT.fill(endereco);
    await expect(checkoutPage.inputEnderecoUSDT).toHaveValue(endereco);
  });

  test('CT-CHK08 | Triste — Switch "Valor mínimo" inativo por padrão', async ({ checkoutPage }) => {
    await expect(checkoutPage.switchValorMinimo).toHaveAttribute('aria-checked', 'false');
  });
});
