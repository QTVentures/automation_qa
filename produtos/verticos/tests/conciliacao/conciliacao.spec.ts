import { test, expect } from '../../fixtures';
import { TEXTOS } from '../../textos';

const { conciliacao } = TEXTOS;

/**
 * Conciliação bancária, etapa 1 "Importar extrato" (plano: CON-001, CON-004;
 * spec QTV-578; regressões QTV-1779 e QTV-2267, concluídas).
 * Nada é enviado: os testes só olham o formulário.
 */
test.describe('Conciliação bancária', { tag: ['@regressivo', '@verticos', '@conciliacao', '@producao'] }, () => {
  test.beforeEach(async ({ conciliacaoPage }) => {
    await conciliacaoPage.abrir();
    await expect(conciliacaoPage.titulo).toBeVisible();
  });

  test('CON-001 | Feliz — Escolher o tipo: Conta Bancária ou Cartão de Crédito', { tag: '@smoke' }, async ({ conciliacaoPage, compararTela }) => {
    await expect(conciliacaoPage.opcaoContaBancaria).toBeVisible();
    await expect(conciliacaoPage.opcaoCartao).toBeVisible();

    await test.step('Cartão de crédito mostra o campo do cartão', async () => {
      await conciliacaoPage.escolherCartao();
      await expect(conciliacaoPage.campoCartao).toBeVisible();
      await expect(conciliacaoPage.campoContaBancaria).toBeHidden();
    });

    await test.step('Conta bancária mostra o campo da conta', async () => {
      await conciliacaoPage.escolherContaBancaria();
      await expect(conciliacaoPage.campoContaBancaria).toBeVisible();
      await expect(conciliacaoPage.campoCartao).toBeHidden();
    });

    await compararTela('conciliacao-conta-bancaria');
  });

  test('CON-004 | Triste — Campos obrigatórios sinalizados com * no formulário de importação', async ({ conciliacaoPage }) => {
    await conciliacaoPage.escolherContaBancaria();
    for (const rotulo of [conciliacao.campoEmpresa, conciliacao.campoContaBancaria, conciliacao.campoPeriodo]) {
      await expect(conciliacaoPage.rotuloObrigatorio(rotulo), `"${rotulo}" deveria ter *`).toBeVisible();
    }
    // QTV-2267: só "Buscar lançamentos até" fica sem *, por ser opcional.
    await expect(conciliacaoPage.rotuloOpcional(conciliacao.campoBuscarAte)).toBeVisible();
    // Pendência: o rótulo do upload do extrato e a mensagem ao importar vazio não constam nos cards.
  });
});
