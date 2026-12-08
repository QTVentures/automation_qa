import { test, expect } from '../../../fixtures';
import { API } from '../../../api/endpoints';
import { CONTA_SIMULADA, SAIDAS_NAO_ENVIADAS, umMovimento, umRecebedor } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { regexDeReais } from '../../../../../core/dinheiro';
import { TEXTOS } from '../../../textos';

const { extrato, pix, rotas } = TEXTOS;

const VALOR = 7;
const URL_DO_EXTRATO = new RegExp(`${rotas.extrato}$`);

/** F11 · PIX recusado, cancelado ou estornado no extrato e na Home (GDX-1112). P0: X1. */
test.describe('PIX recusado, cancelado ou estornado', { tag: ['@regressivo', '@globaldex', '@extrato'] }, () => {
  for (const status of SAIDAS_NAO_ENVIADAS) {
    test(`PIX-034: saída ${status} aparece no extrato riscada, como "PIX não enviado" e sem comprovante`, async ({
      page, backend, api, extratoPage,
    }) => {
      const contraparte = `Recebedor ${status}`;
      const recusado = umMovimento().enviado(VALOR).comStatus(status).com(contraparte).build();
      await entrarNoApp(page, backend, { movimentos: [recusado] });
      await backend.comprovantesDe([recusado]);

      await extratoPage.abrir();
      const linha = extratoPage.linha(contraparte);

      await expect(linha).toContainText(extrato.pixNaoEnviado);
      const rotulo = (extrato.rotuloDoStatus as Record<string, string>)[status];
      // O roteiro não traz o rótulo do IGNORED: confere só a nota.
      if (rotulo) await expect(linha).toContainText(rotulo);
      await expect.poll(() => extratoPage.valorRiscado(linha, regexDeReais(VALOR)), 'valor riscado').toBe(true);

      await test.step('E a linha não abre comprovante', async () => {
        await expect(extratoPage.linkDaLinha(linha)).toHaveCount(0);
        await linha.click();
        await expect(page).toHaveURL(URL_DO_EXTRATO);
        expect(api.chamadasDe(API.statusInvoice)).toHaveLength(0);
      });
    });
  }

  test('PIX-034: transferência interna que não saiu aparece como "Transferência não enviada"', async ({
    page, backend, extratoPage,
  }) => {
    const transferencia = umMovimento().enviado(VALOR).pelo('INTERNAL_TRANSFER').comStatus('FAILED').com('Conta Interna QA').build();
    await entrarNoApp(page, backend, { movimentos: [transferencia] });

    await extratoPage.abrir();

    await expect(extratoPage.linha('Conta Interna QA')).toContainText(extrato.transferenciaNaoEnviada);
  });

  test('PIX-034: boleto que não foi pago aparece como "Boleto não pago"', async ({ page, backend, extratoPage }) => {
    const boleto = umMovimento().enviado(VALOR).pelo('BANK_SLIP').comStatus('FAILED').com('Empresa Beneficiária Ltda').build();
    await entrarNoApp(page, backend, { movimentos: [boleto] });

    await extratoPage.abrir();

    await expect(extratoPage.linha('Empresa Beneficiária Ltda')).toContainText(extrato.boletoNaoPago);
  });

  test('PIX-034: comprovante de saída recusada aberto pela URL volta para o extrato (X2)', async ({
    page, backend, comprovantePage,
  }) => {
    const recusado = umMovimento().enviado(VALOR).comStatus('FAILED').com('Recebedor Recusado').build();
    await entrarNoApp(page, backend, { movimentos: [recusado] });
    await backend.comprovantesDe([recusado]);

    await comprovantePage.abrir(recusado.id);

    await expect(page).toHaveURL(URL_DO_EXTRATO);
  });

  test('PIX-034: entrada devolvida aparece como "Reembolsado" no extrato (X8)', async ({
    page, backend, extratoPage,
  }) => {
    const devolvido = umMovimento().recebido(VALOR).comStatus('REFUNDED').com('Pagador Reembolsado').build();
    await entrarNoApp(page, backend, { movimentos: [devolvido] });

    await extratoPage.abrir();

    await expect(extratoPage.linha('Pagador Reembolsado')).toContainText(extrato.reembolsado);
  });

  for (const [tela, viewport] of [
    ['celular', { width: 390, height: 844 }],
    ['desktop', { width: 1280, height: 800 }],
  ] as const) {
    test.describe(`na Home (${tela})`, () => {
      test.use({ viewport });

      test(`HOM-004: PIX recusado na atividade recente com o mesmo tratamento do extrato (${tela})`, async ({
        page, backend, homePage,
      }) => {
        const recusado = umMovimento().enviado(VALOR).comStatus('FAILED').com('Recebedor Recusado').build();
        await entrarNoApp(page, backend, { movimentos: [recusado] });

        const linha = homePage.linha('Recebedor Recusado');
        await expect(linha).toContainText(extrato.pixNaoEnviado);
        await expect(linha).toContainText(extrato.rotuloDoStatus.FAILED);
        await expect.poll(() => homePage.valorRiscado(linha, regexDeReais(VALOR)), 'valor riscado').toBe(true);
        await expect(homePage.linkDaLinha(linha)).toHaveCount(0);
      });

      test(`HOM-004: entrada devolvida aparece como "Reembolsado" na Home (${tela})`, async ({
        page, backend, homePage,
      }) => {
        const devolvido = umMovimento().recebido(VALOR).comStatus('REFUNDED').com('Pagador Reembolsado').build();
        await entrarNoApp(page, backend, { movimentos: [devolvido] });

        await expect(homePage.linha('Pagador Reembolsado')).toContainText(extrato.reembolsado);
      });
    });
  }

  test('PIX-036: recusa do provedor não promete "Nenhum valor foi debitado"', async ({
    page, backend, enviarPixPage, valorPixPage, revisaoPixPage, resultadoPixPage,
  }) => {
    // Bug aberto GDX-1101 (item 1): a EST-01 afirma que nada foi debitado sem o back confirmar o estorno.
    test.fail();
    const recebedor = umRecebedor().build();
    await entrarNoApp(page, backend, { saldo: 100 });
    await backend.recebedorEncontrado(recebedor);
    await backend.tarifaDe(VALOR, 0.5);
    await backend.semPasskeys();
    await backend.pagamentoAceitoComStatus(['WAITING_WITHDRAW', 'FAILED']);

    await enviarPixPage.abrir();
    await enviarPixPage.continuarComChave(recebedor.key);
    await valorPixPage.revisarEnvioDe(VALOR);
    await revisaoPixPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

    await expect(resultadoPixPage.falha).toBeVisible();
    await expect(page.getByText(pix.nenhumValorDebitado)).toHaveCount(0);
  });
});
