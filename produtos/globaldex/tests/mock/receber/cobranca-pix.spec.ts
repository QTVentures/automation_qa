import { test, expect } from '../../../fixtures';
import { API } from '../../../api/endpoints';
import { umMovimento } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { brCodeDinamico } from '../../../../../core/dados/brcode';
import { regexDeReais } from '../../../../../core/dinheiro';
import { TEXTOS } from '../../../textos';

const { rotas } = TEXTOS;

const VALOR = 1;
const CODIGO_DA_COBRANCA = brCodeDinamico('pix.bancoexemplo.com/qr/v2/cob/qa-receber-001');

/** F14 · Receber: cobrança PIX (GDX-1115). P0: entrada de dinheiro. */
test.describe('Receber: cobrança PIX', { tag: ['@regressivo', '@globaldex', '@receber'] }, () => {
  test.beforeEach(async ({ page, backend }) => {
    await entrarNoApp(page, backend);
  });

  test('REC-001: gera a cobrança de R$ 1,00 pela Home e mostra valor, QR e código', { tag: '@smoke' }, async ({
    cobrancaPixPage, backend, api, page,
  }) => {
    await backend.cobrancaGerada(VALOR, CODIGO_DA_COBRANCA, 1_500);

    await test.step('Quando vou de "Receber" a "Gerar uma cobrança PIX"', async () => {
      await cobrancaPixPage.botaoReceber.click();
      await cobrancaPixPage.botaoGerarCobrancaPix.click();
      await expect(cobrancaPixPage.titulo).toBeVisible();
      await expect(cobrancaPixPage.pergunta).toBeVisible();
      await expect(cobrancaPixPage.cobrandoEsseValor).toBeVisible();
    });

    await test.step('E gero a cobrança de R$ 1,00', async () => {
      await cobrancaPixPage.gerarCobrancaDe(VALOR);
      await expect(cobrancaPixPage.gerando).toBeVisible();
    });

    await test.step('Então vejo "Cobrança gerada" com valor, código copia e cola e QR', async () => {
      await expect(cobrancaPixPage.cobrancaGerada).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`${rotas.cobrancaGerada}$`));
      await expect(cobrancaPixPage.rotuloValor).toBeVisible();
      await expect(page.getByText(regexDeReais(VALOR)).first()).toBeVisible();
      await expect(cobrancaPixPage.rotuloCodigo).toBeVisible();
      await expect(cobrancaPixPage.botaoCopiar).toBeVisible();
      await expect(cobrancaPixPage.botaoCompartilharQr).toBeVisible();
    });

    await test.step('E o back recebeu { amount: 1 }, não 100', async () => {
      expect(api.chamadasDe(API.gerarCobranca)).toHaveLength(1);
      expect(api.ultimaChamadaDe(API.gerarCobranca)?.corpo).toMatchObject({ amount: VALOR });
    });
  });

  test.describe('com permissão de área de transferência', () => {
    test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

    test('REC-002: "Copiar" copia o código da cobrança e avisa "Código copiado"', async ({
      cobrancaPixPage, backend,
    }) => {
      await backend.cobrancaGerada(VALOR, CODIGO_DA_COBRANCA);

      await cobrancaPixPage.abrir();
      await cobrancaPixPage.gerarCobrancaDe(VALOR);
      await cobrancaPixPage.botaoCopiar.click();

      await expect(cobrancaPixPage.avisoCodigoCopiado).toBeVisible();
      expect(await cobrancaPixPage.lerAreaDeTransferencia()).toBe(CODIGO_DA_COBRANCA);
    });
  });

  test('REC-004: falha ao gerar oferece "Tentar de novo" e "Voltar ao início"', async ({ cobrancaPixPage, backend }) => {
    await backend.geracaoDaCobrancaFalha();

    await cobrancaPixPage.abrir();
    await cobrancaPixPage.gerarCobrancaDe(VALOR);

    await expect(cobrancaPixPage.falhaAoGerar).toBeVisible();
    await expect(cobrancaPixPage.botaoTentarDeNovo).toBeVisible();
    await expect(cobrancaPixPage.botaoVoltarAoInicio).toBeVisible();
    await expect(cobrancaPixPage.cobrancaGerada).toHaveCount(0);
  });

  test('REC-005: cobrança gerada e não paga não aparece como entrada no extrato nem na Home (X7)', async ({
    backend, extratoPage, homePage, page,
  }) => {
    const valorNaoPago = 1.23;
    const pago = umMovimento().recebido(2).com('Pagador Confirmado').build();
    const naoPaga = umMovimento().recebido(valorNaoPago).comStatus('PENDING').com('Cobrança Aberta').build();
    await backend.extratoCom([pago, naoPaga]);

    await extratoPage.abrir();
    await expect(extratoPage.linha('Pagador Confirmado')).toBeVisible();
    await expect(page.getByText(regexDeReais(valorNaoPago))).toHaveCount(0);

    await homePage.abrir();
    await expect(homePage.linha('Pagador Confirmado')).toBeVisible();
    await expect(page.getByText(regexDeReais(valorNaoPago))).toHaveCount(0);
  });

  test('REC-006: /receive/pix/charge aberta sem estado vai para as cobranças', async ({ cobrancaPixPage, page }) => {
    await cobrancaPixPage.abrirCobrancaGeradaSemEstado();

    await expect(page).toHaveURL(new RegExp(`${rotas.cobrancas}$`));
  });
});
