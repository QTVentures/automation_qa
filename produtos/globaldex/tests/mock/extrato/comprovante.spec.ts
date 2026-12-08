import { test, expect } from '../../../fixtures';
import { umMovimento } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { regexDeReais } from '../../../../../core/dinheiro';
import { TEXTOS } from '../../../textos';

const { comprovante } = TEXTOS;

const ENVIADO = umMovimento().enviado(7, 0.5).com('Maria Recebedora', 'Banco Destino S.A.').build();
const RECEBIDO = umMovimento()
  .recebido(100, 98.5)
  .com('Pagador de Teste', 'Banco Origem S.A.')
  .comEndToEnd('E00000000202612050000QA0000077')
  .build();

/** F18 · Comprovante (GDX-1119). P0: comprovante errado já foi compartilhado com clientes (P3, X12, X13). */
test.describe('Comprovante', { tag: ['@regressivo', '@globaldex', '@extrato'] }, () => {
  test.beforeEach(async ({ page, backend }) => {
    await entrarNoApp(page, backend);
  });

  test('EXT-012: PIX enviado mostra o valor pedido, o total debitado com tarifa e o recebedor (X12)', { tag: '@smoke' }, async ({
    backend, comprovantePage,
  }) => {
    await backend.comprovantesDe([ENVIADO]);

    await comprovantePage.abrir(ENVIADO.id);

    await expect(comprovantePage.campo(comprovante.voceEnviou)).toContainText(regexDeReais(ENVIADO.requested_amount!));
    await expect(comprovantePage.campo(comprovante.totalDebitado)).toContainText(regexDeReais(ENVIADO.final_amount!));
    await expect(comprovantePage.campo(comprovante.nome)).toContainText(ENVIADO.counterparty.name);
    await expect(comprovantePage.campo(comprovante.instituicao)).toContainText(ENVIADO.counterparty.institution);
    await expect(comprovantePage.botaoReembolso, '"Reembolso" só em entrada paga').toHaveCount(0);
  });

  // O plano não tem caso próprio para o comprovante de PIX recebido; fica com o EXT-012 (pendência no README).
  test('EXT-012: PIX recebido mostra bruto, líquido, remetente, ID e e2e, com "Reembolso"', async ({
    backend, comprovantePage, page,
  }) => {
    await backend.comprovantesDe([RECEBIDO]);

    await comprovantePage.abrir(RECEBIDO.id);

    await expect(comprovantePage.tituloRecebimentoPix).toBeVisible();
    await expect(comprovantePage.campo(comprovante.valorPago)).toContainText(regexDeReais(RECEBIDO.requested_amount!));
    await expect(comprovantePage.campo(comprovante.voceRecebeuExatamente)).toContainText(regexDeReais(RECEBIDO.final_amount!));
    await expect(comprovantePage.campo(comprovante.impostosETarifas)).toBeVisible();
    await expect(comprovantePage.campo(comprovante.dataEHora)).toBeVisible();
    await expect(comprovantePage.dadosDoRemetente).toBeVisible();
    await expect(comprovantePage.campo(comprovante.nome)).toContainText(RECEBIDO.counterparty.name);
    await expect(comprovantePage.campo(comprovante.instituicao)).toContainText(RECEBIDO.counterparty.institution);
    await expect(comprovantePage.campo(comprovante.idDaTransacao)).toBeVisible();
    await expect(page.getByText(RECEBIDO.end_to_end_id)).toBeVisible();
    await expect(comprovantePage.botaoReembolso).toBeVisible();
  });

  test('EXT-012: "ver taxas" abre "Taxas" com o detalhamento e fecha em "Entendi"', async ({
    backend, comprovantePage,
  }) => {
    await backend.comprovantesDe([ENVIADO]);

    await comprovantePage.abrir(ENVIADO.id);
    await comprovantePage.verTaxas.click();

    await expect(comprovantePage.folhaDeTaxas).toContainText(comprovante.tituloTaxas);
    await expect(comprovantePage.detalhamentoDasTaxas).toBeVisible();
    await comprovantePage.botaoEntendi.click();
    await expect(comprovantePage.folhaDeTaxas).toBeHidden();
  });

  test('EXT-015: "Compartilhar" no desktop baixa o comprovante e avisa "Comprovante baixado"', async ({
    backend, comprovantePage, page,
  }) => {
    await backend.comprovantesDe([RECEBIDO]);
    await comprovantePage.abrir(RECEBIDO.id);
    await expect(comprovantePage.tituloRecebimentoPix).toBeVisible();

    const download = page.waitForEvent('download');
    await comprovantePage.botaoCompartilhar.click();

    expect((await download).suggestedFilename()).not.toBe('');
    await expect(comprovantePage.avisoComprovanteBaixado).toBeVisible();
  });

  test('EXT-007: transferência interna abre "Comprovante de transferência" (X9)', async ({ backend, comprovantePage }) => {
    const transferencia = umMovimento().enviado(3).pelo('INTERNAL_TRANSFER').com('Colega Destino').build();
    await backend.comprovantesDe([transferencia]);

    await comprovantePage.abrir(transferencia.id);

    await expect(comprovantePage.tituloTransferencia).toBeVisible();
  });

  test.describe('reembolsos (X8)', () => {
    test('DEV-012: reembolso recebido tem o título "Comprovante de reembolso recebido"', async ({
      backend, comprovantePage,
    }) => {
      const reembolso = umMovimento().recebido(20).comStatus('REFUND_IN').com('Loja Reembolsadora').build();
      await backend.comprovantesDe([reembolso]);

      await comprovantePage.abrir(reembolso.id);

      await expect(comprovantePage.tituloReembolsoRecebido).toBeVisible();
    });

    test('DEV-012: recebimento devolvido tem "Comprovante de recebimento reembolsado" e "Valor reembolsado"', async ({
      backend, comprovantePage,
    }) => {
      const devolvido = umMovimento().recebido(20).comStatus('REFUNDED').com('Pagador Reembolsado').build();
      await backend.comprovantesDe([devolvido]);

      await comprovantePage.abrir(devolvido.id);

      await expect(comprovantePage.tituloRecebimentoReembolsado).toBeVisible();
      await expect(comprovantePage.campo(comprovante.valorReembolsado)).toBeVisible();
      await expect(comprovantePage.botaoReembolso, 'não estorna de novo').toHaveCount(0);
    });

    test('DEV-012: estorno pedido tem o título "Comprovante de reembolso solicitado"', async ({
      backend, comprovantePage,
    }) => {
      const solicitado = umMovimento().enviado(20).comStatus('REFUND_REQUESTED').com('Pagador Original').build();
      await backend.comprovantesDe([solicitado]);

      await comprovantePage.abrir(solicitado.id);

      await expect(comprovantePage.tituloReembolsoSolicitado).toBeVisible();
    });
  });
});
