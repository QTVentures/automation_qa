import { test, expect } from '../fixtures';
import { ROTAS } from '../rotas';

test.describe('Swap — Trocar BRL ↔ BRC', { tag: ['@regressivo', '@brcpix', '@swap'] }, () => {
  test.beforeEach(async ({ swapPage }) => {
    await swapPage.abrir();
  });

  test('CT-S01 | Feliz — Página carrega na URL correta', async ({ page }) => {
    await expect(page).toHaveURL(new RegExp(ROTAS.swap));
  });

  test('CT-S02 | Feliz — Input de valor visível', async ({ swapPage }) => {
    await expect(swapPage.valorInput).toBeVisible();
  });

  test('CT-S03 | Feliz — Input aceita valor numérico', async ({ swapPage }) => {
    await swapPage.valorInput.fill('100');
    await expect(swapPage.valorInput).toHaveValue('100');
  });

  test('CT-S04 | Feliz — Campo endereço Liquid visível', async ({ swapPage }) => {
    await expect(swapPage.liquidAddressInput).toBeVisible();
  });

  test('CT-S05 | Feliz — Slider "Deslize para confirmar" visível', async ({ swapPage }) => {
    await expect(swapPage.deslizarConfirmarSlider).toBeVisible();
  });

  test('CT-S06 | Feliz — Botão inverter direção visível', async ({ swapPage }) => {
    await expect(swapPage.inverterDirecaoBtn).toBeVisible();
  });
});
