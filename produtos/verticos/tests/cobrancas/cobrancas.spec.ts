import { test, expect } from '../../fixtures';
import { TEXTOS } from '../../textos';

const { cobrancas } = TEXTOS;

/** Gestão de cobranças (plano: COB-001; VTC-06; regressão QTV-1821, concluído). */
test.describe('Cobranças', { tag: ['@regressivo', '@verticos', '@cobrancas', '@producao'] }, () => {
  test('COB-001 | Feliz — Módulo abre na aba "Por cliente" (Cobranças por Cliente)', async ({ cobrancasPage, page, compararTela }) => {
    await cobrancasPage.abrir();

    await expect(cobrancasPage.abaPorCliente).toBeVisible();
    // Conferir no app se a aba usa role="tab" (aria-selected); ver pendências no README.
    await expect(cobrancasPage.abaPorCliente).toHaveAttribute('aria-selected', 'true');
    await expect(cobrancasPage.abaTodas).not.toHaveAttribute('aria-selected', 'true');
    // QTV-1821: o defeito era a URL resolver para ?tab=list.
    expect(page.url()).not.toContain(cobrancas.parametroDaAbaTodas);
    await compararTela('cobrancas-por-cliente');
  });
});
