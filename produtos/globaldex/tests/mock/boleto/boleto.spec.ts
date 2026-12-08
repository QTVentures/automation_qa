import { test, expect } from '../../../fixtures';
import { API } from '../../../api/endpoints';
import { CONTA_SIMULADA, RECUSAS_DE_BOLETO, umUsuario } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { comDigitoVerificadorErrado, umBoleto } from '../../../../../core/dados/boleto';
import { TEXTOS } from '../../../textos';

const { boleto, rotas } = TEXTOS;

const VALOR = 150.75;
const TARIFA = 1.5;
const SALDO_SUFICIENTE = 1_000;
const { linhaDigitavel: LINHA } = umBoleto({ valor: VALOR });

/** F12 · Boleto por digitação (GDX-1113). P0: move dinheiro e consome limite. */
test.describe('Boleto por digitação', { tag: ['@regressivo', '@globaldex', '@boleto'] }, () => {
  test.describe('com conta ativa e 2FA', () => {
    test.beforeEach(async ({ page, backend }) => {
      await entrarNoApp(page, backend, { saldo: SALDO_SUFICIENTE });
      await backend.semPasskeys();
      await backend.boletoValido(LINHA, VALOR, TARIFA);
    });

    test('BOL-001: boleto válido é pago com o código 2FA e mostra "BOLETO PAGO"', { tag: '@smoke' }, async ({
      pagarBoletoPage, revisaoBoletoPage, resultadoPixPage, backend, api,
    }) => {
      await backend.pagamentoDeBoletoCom('PAID');

      await test.step('Quando digito a linha e revejo os dados do boleto', async () => {
        await pagarBoletoPage.abrir();
        await expect(pagarBoletoPage.titulo).toBeVisible();
        await pagarBoletoPage.pagar(LINHA);
        await expect(revisaoBoletoPage.dadosDoBoleto).toBeVisible();
        await expect(revisaoBoletoPage.beneficiario).toBeVisible();
      });

      await test.step('E confirmo com o código 2FA', async () => {
        await revisaoBoletoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);
      });

      await test.step('Então vejo "Pronto!" e "BOLETO PAGO", e o pagamento leva linha e código', async () => {
        await expect(resultadoPixPage.pronto).toBeVisible();
        await expect(resultadoPixPage.boletoPago).toBeVisible();
        expect(api.ultimaChamadaDe(API.validarBoleto)?.corpo).toMatchObject({ barcode: LINHA });
        expect(api.ultimaChamadaDe(API.pagarBoleto)?.corpo).toMatchObject({
          barcode: LINHA,
          code: CONTA_SIMULADA.codigoDoisFatores,
        });
      });

      await test.step('E saldo, limites e extrato são recarregados', async () => {
        const pagamento = api.ultimaChamadaDe(API.pagarBoleto)!;
        for (const endpoint of [API.saldo, API.limites, API.invoices]) {
          expect(api.chamadasDepoisDe(pagamento, endpoint), `${endpoint.caminho} recarregado`).not.toHaveLength(0);
        }
      });
    });

    test('BOL-003: dígito verificador errado não segue para a validação', async ({ pagarBoletoPage, page, api }) => {
      await pagarBoletoPage.abrir();
      await pagarBoletoPage.pagar(comDigitoVerificadorErrado(LINHA));

      await expect(page).toHaveURL(new RegExp(`${rotas.boleto}$`));
      expect(api.chamadasDe(API.validarBoleto)).toHaveLength(0);
    });

    test('BOL-004: boleto vencido ou inativo mostra "Não conseguimos ler este boleto"', async ({
      pagarBoletoPage, revisaoBoletoPage, backend,
    }) => {
      await backend.boletoVencido();

      await pagarBoletoPage.abrir();
      await pagarBoletoPage.pagar(LINHA);

      await expect(revisaoBoletoPage.avisoNaoConseguimosLer).toBeVisible();
      await expect(revisaoBoletoPage.botaoDigitarNovamente).toBeVisible();
    });

    test('BOL-005: falha na validação oferece "Tentar de novo"', async ({
      pagarBoletoPage, revisaoBoletoPage, backend,
    }) => {
      await backend.validacaoDoBoletoFalha();

      await pagarBoletoPage.abrir();
      await pagarBoletoPage.pagar(LINHA);

      await expect(revisaoBoletoPage.avisoFalhaNaValidacao).toBeVisible();
      await expect(revisaoBoletoPage.botaoTentarDeNovo).toBeVisible();
    });

    for (const recusa of RECUSAS_DE_BOLETO) {
      test(`BOL-006: pagamento recusado (${recusa}) leva à tela de falha, sem "BOLETO PAGO"`, async ({
        pagarBoletoPage, revisaoBoletoPage, resultadoPixPage, backend,
      }) => {
        await backend.pagamentoDeBoletoRecusado(recusa);

        await pagarBoletoPage.abrir();
        await pagarBoletoPage.pagar(LINHA);
        await revisaoBoletoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

        await expect(revisaoBoletoPage.avisoNaoConseguimosLer).toBeVisible();
        await expect(resultadoPixPage.boletoPago).toHaveCount(0);
      });
    }

    test('BOL-008: código 2FA errado mostra um único aviso e continua na revisão', async ({
      pagarBoletoPage, revisaoBoletoPage, backend, page,
    }) => {
      await backend.pagamentoDeBoletoComCodigoErrado();

      await pagarBoletoPage.abrir();
      await pagarBoletoPage.pagar(LINHA);
      await revisaoBoletoPage.confirmarComCodigo('000000');

      await expect(page.getByText(boleto.falhaNoPagamento)).toHaveCount(1);
      await expect(page).toHaveURL(new RegExp(`${rotas.revisaoBoleto}$`));
    });

    test('BOL-010: pagamento FAILED leva à tela de falha, sem "BOLETO PAGO"', async ({
      pagarBoletoPage, revisaoBoletoPage, resultadoPixPage, backend,
    }) => {
      // Bug aberto GDX-1097 (item 1): a tela de sucesso ignora o status do pagamento.
      test.fail();
      await backend.pagamentoDeBoletoCom('FAILED');

      await pagarBoletoPage.abrir();
      await pagarBoletoPage.pagar(LINHA);
      await revisaoBoletoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

      await expect(resultadoPixPage.falha).toBeVisible();
      await expect(resultadoPixPage.boletoPago).toHaveCount(0);
    });

    test('BOL-010: pagamento PENDING não mostra "BOLETO PAGO"', async ({
      pagarBoletoPage, revisaoBoletoPage, resultadoPixPage, backend,
    }) => {
      // Bug aberto GDX-1097 (item 1): a tela de sucesso ignora o status do pagamento.
      test.fail();
      await backend.pagamentoDeBoletoCom('PENDING');

      await pagarBoletoPage.abrir();
      await pagarBoletoPage.pagar(LINHA);
      await revisaoBoletoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

      // Espera um desfecho na tela antes de conferir a ausência, senão a checagem
      // passaria antes de a tela renderizar. Quando a correção criar uma tela de
      // "processando" com texto próprio, incluir esse texto aqui.
      await expect(resultadoPixPage.pronto.or(resultadoPixPage.falha).first()).toBeVisible();
      await expect(resultadoPixPage.boletoPago).toHaveCount(0);
    });

    test('BOL-011: confirmar várias vezes envia um único pagamento', async ({
      pagarBoletoPage, revisaoBoletoPage, resultadoPixPage, backend, api,
    }) => {
      await backend.pagamentoDeBoletoCom('PAID', 1_500);

      await pagarBoletoPage.abrir();
      await pagarBoletoPage.pagar(LINHA);
      await revisaoBoletoPage.botaoConfirmarTransferencia.click();
      await revisaoBoletoPage.campoCodigo.fill(CONTA_SIMULADA.codigoDoisFatores);
      await revisaoBoletoPage.botaoConfirmarPagamento.dblclick();

      await expect(resultadoPixPage.pronto).toBeVisible();
      expect(api.chamadasDe(API.pagarBoleto)).toHaveLength(1);
    });
  });

  test('BOL-007: saldo que não cobre o total mostra "Fundos insuficientes" e não paga', async ({
    page, backend, pagarBoletoPage, revisaoBoletoPage, api,
  }) => {
    await entrarNoApp(page, backend, { saldo: VALOR });
    await backend.semPasskeys();
    await backend.boletoValido(LINHA, VALOR, TARIFA);

    await pagarBoletoPage.abrir();
    await pagarBoletoPage.pagar(LINHA);
    await revisaoBoletoPage.botaoConfirmarTransferencia.click();

    await expect(revisaoBoletoPage.avisoFundosInsuficientes).toBeVisible();
    expect(api.chamadasDe(API.pagarBoleto)).toHaveLength(0);
  });

  test('BOL-009: conta sem 2FA é levada a ativar a verificação', async ({
    page, backend, pagarBoletoPage, revisaoBoletoPage, api,
  }) => {
    // Bug aberto GDX-1097 (item 2): o boleto não tem a trava de 2FA que o PIX tem.
    test.fail();
    await entrarNoApp(page, backend, { usuario: umUsuario().semDoisFatores().build(), saldo: SALDO_SUFICIENTE });
    await backend.semPasskeys();
    await backend.boletoValido(LINHA, VALOR, TARIFA);

    await pagarBoletoPage.abrir();
    await pagarBoletoPage.pagar(LINHA);
    await revisaoBoletoPage.botaoConfirmarTransferencia.click();

    await expect(revisaoBoletoPage.avisoAtiveDoisFatores).toBeVisible();
    expect(api.chamadasDe(API.pagarBoleto)).toHaveLength(0);
  });

  test('BOL-013: /pay/boleto/review aberto direto volta para o início', async ({ page, backend }) => {
    await entrarNoApp(page, backend);

    await page.goto(rotas.revisaoBoleto);

    await expect(page).toHaveURL(new RegExp(`${rotas.boleto}$`));
  });
});
