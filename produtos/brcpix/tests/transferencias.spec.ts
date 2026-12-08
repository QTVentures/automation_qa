import { test, expect } from '../fixtures';

test.describe('Transferências (Enviar)', { tag: ['@regressivo', '@brcpix', '@transferencias'] }, () => {
  test.beforeEach(async ({ transferenciasPage }) => {
    await transferenciasPage.abrir();
  });

  test('CT-T01 | Feliz — Título "Transferências" visível', async ({ transferenciasPage }) => {
    await expect(transferenciasPage.titulo).toBeVisible();
  });

  test('CT-T02 | Feliz — Botão Real Brasileiro visível', async ({ transferenciasPage }) => {
    await expect(transferenciasPage.btnRealBrasileiro).toBeVisible();
  });

  test('CT-T03 | Feliz — Botão Liquid Network visível', async ({ transferenciasPage }) => {
    await expect(transferenciasPage.btnLiquidNetwork).toBeVisible();
  });

  test('CT-T04 | Feliz — Saldo disponível exibido', async ({ transferenciasPage }) => {
    await expect(transferenciasPage.saldoDisponivel).toBeVisible();
  });

  test('CT-T05 | Feliz — Botão atualizar saldo clicável', async ({ transferenciasPage }) => {
    await expect(transferenciasPage.btnAtualizarSaldo).toBeEnabled();
    await transferenciasPage.btnAtualizarSaldo.click();
    await expect(transferenciasPage.saldoDisponivel).toBeVisible();
  });

  test('CT-T06 | Feliz — Botão "Transferir BRL via PIX" visível', async ({ transferenciasPage }) => {
    await expect(transferenciasPage.btnTransferirBRL).toBeVisible();
  });

  // T07 e T08 dependem da conta de teste estar com saldo zerado.
  test('CT-T07 | Triste — "Transferir BRL via PIX" desabilitado com saldo zerado', async ({ transferenciasPage }) => {
    await expect(transferenciasPage.btnTransferirBRL).toBeDisabled();
  });

  test('CT-T08 | Triste — "Converter" desabilitado com saldo zerado', async ({ transferenciasPage }) => {
    await expect(transferenciasPage.btnConverter).toBeDisabled();
  });
});
