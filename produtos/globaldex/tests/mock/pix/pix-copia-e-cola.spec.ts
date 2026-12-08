import { test, expect } from '../../../fixtures';
import { API } from '../../../api/endpoints';
import { CONTA_SIMULADA, umRecebedor } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { brCodeDinamico, brCodeEstatico, comCrcErrado } from '../../../../../core/dados/brcode';
import { regexDeReais } from '../../../../../core/dinheiro';
import { TEXTOS } from '../../../textos';

const { pix } = TEXTOS;

const VALOR = 7;
const TARIFA = 0.5;
const CHAVE_DO_RECEBEDOR = 'maria@exemplo.com';
const CODIGO_COM_VALOR = brCodeEstatico(CHAVE_DO_RECEBEDOR, { valor: VALOR });
const CODIGO_SEM_VALOR = brCodeEstatico(CHAVE_DO_RECEBEDOR);
const CODIGO_DINAMICO = brCodeDinamico('pix.bancoexemplo.com/qr/v2/cobv/qa001');

/** F08 · PIX Copia e Cola (GDX-1109). P0: move dinheiro. */
test.describe('PIX Copia e Cola', { tag: ['@regressivo', '@globaldex', '@pix'] }, () => {
  test.beforeEach(async ({ page, backend }) => {
    await entrarNoApp(page, backend, { saldo: 100 });
    await backend.tarifaDe(VALOR, TARIFA);
    await backend.semPasskeys();
  });

  test('PIX-021: código com valor paga com o BR Code inteiro e keyType QR_CODE', { tag: '@smoke' }, async ({
    copiaEColaPage, revisaoPixPage, resultadoPixPage, backend, api,
  }) => {
    await test.step('Dado um BR Code estático com valor de R$ 7,00', async () => {
      await backend.recebedorEncontrado(umRecebedor().comChave(CODIGO_COM_VALOR, 'QR_CODE').build());
      await backend.pagamentoAceitoComStatus(['PAID']);
    });

    await test.step('Quando colo o código e confirmo com o 2FA', async () => {
      await copiaEColaPage.abrir();
      await copiaEColaPage.pagarCodigo(CODIGO_COM_VALOR);
      await expect(revisaoPixPage.titulo).toBeVisible();
      await expect(revisaoPixPage.valorEnviado(regexDeReais(VALOR))).toBeVisible();
      await revisaoPixPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);
    });

    await test.step('Então o pagamento sai com o código inteiro e vejo "Pronto!"', async () => {
      await expect(resultadoPixPage.pronto).toBeVisible();
      expect(api.ultimaChamadaDe(API.consultaPix)?.corpo).toMatchObject({ key: CODIGO_COM_VALOR, keyType: 'QR_CODE' });

      const pagamento = api.ultimaChamadaDe(API.pagarPix)?.corpo as Record<string, unknown>;
      expect(pagamento).toMatchObject({
        key: CODIGO_COM_VALOR,
        keyType: 'QR_CODE',
        amount: VALOR,
        code: CONTA_SIMULADA.codigoDoisFatores,
      });
      // E1: o documento vai só com CPF/CNPJ, até 20 caracteres.
      if (pagamento.document !== undefined) expect(String(pagamento.document).length).toBeLessThanOrEqual(20);
    });
  });

  test('PIX-021: código sem valor pede o valor como no PIX por chave', async ({
    copiaEColaPage, valorPixPage, backend,
  }) => {
    await backend.recebedorEncontrado(umRecebedor().comChave(CODIGO_SEM_VALOR, 'QR_CODE').build());

    await copiaEColaPage.abrir();
    await copiaEColaPage.pagarCodigo(CODIGO_SEM_VALOR);

    await expect(valorPixPage.titulo).toBeVisible();
  });

  test('PIX-021: código dinâmico mostra na revisão o valor da consulta, não R$ 0,00', async ({
    copiaEColaPage, revisaoPixPage, backend, page,
  }) => {
    const valorDaCobranca = 42.9;
    await backend.recebedorEncontrado(
      umRecebedor().comChave(CODIGO_DINAMICO, 'QR_CODE').comValor(valorDaCobranca).semDocumento().build(),
    );

    await copiaEColaPage.abrir();
    await copiaEColaPage.pagarCodigo(CODIGO_DINAMICO);

    await expect(revisaoPixPage.valorEnviado(regexDeReais(valorDaCobranca))).toBeVisible();
    await expect(page.getByText(regexDeReais(0))).toHaveCount(0);
  });

  test('PIX-022: dinâmico sem documento chega ao "Pronto!"', async ({
    copiaEColaPage, revisaoPixPage, resultadoPixPage, backend,
  }) => {
    // Bug aberto GDX-1096 (item 2): sem documento no rascunho, o "Pronto!" volta para a Home.
    test.fail();
    await backend.recebedorEncontrado(
      umRecebedor().comChave(CODIGO_DINAMICO, 'QR_CODE').comValor(VALOR).semDocumento().build(),
    );
    await backend.pagamentoAceitoComStatus(['PAID']);

    await copiaEColaPage.abrir();
    await copiaEColaPage.pagarCodigo(CODIGO_DINAMICO);
    await revisaoPixPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

    await expect(resultadoPixPage.pronto).toBeVisible();
  });

  test('PIX-022: recusa do provedor depois do aceite não mostra "Pronto!"', async ({
    copiaEColaPage, revisaoPixPage, resultadoPixPage, backend,
  }) => {
    // Bug aberto GDX-1096 (item 1): /pay/pix/success não espera o status da invoice.
    test.fail();
    await backend.recebedorEncontrado(umRecebedor().comChave(CODIGO_COM_VALOR, 'QR_CODE').build());
    await backend.pagamentoAceitoComStatus(['WAITING_WITHDRAW', 'CANCELLED']);

    await copiaEColaPage.abrir();
    await copiaEColaPage.pagarCodigo(CODIGO_COM_VALOR);
    await revisaoPixPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

    await expect(resultadoPixPage.falha).toBeVisible();
    await expect(resultadoPixPage.pronto).toHaveCount(0);
    await expect(resultadoPixPage.compartilharComprovante).toHaveCount(0);
  });

  test('PIX-023: código colado no campo da chave segue para a revisão', async ({
    enviarPixPage, revisaoPixPage, backend,
  }) => {
    await backend.recebedorEncontrado(umRecebedor().comChave(CODIGO_COM_VALOR, 'QR_CODE').build());

    await enviarPixPage.abrir();
    await enviarPixPage.continuarComChave(CODIGO_COM_VALOR);

    await expect(revisaoPixPage.titulo).toBeVisible();
  });

  test('PIX-027: código com CRC errado avisa "Código PIX inválido"', async ({ copiaEColaPage, api }) => {
    await copiaEColaPage.abrir();
    await copiaEColaPage.pagarCodigo(comCrcErrado(CODIGO_COM_VALOR));

    await expect(copiaEColaPage.avisoCodigoInvalido).toBeVisible();
    // E4: o Continuar não fica travado depois do erro.
    await expect(copiaEColaPage.botaoContinuar).toBeEnabled();
    expect(api.chamadasDe(API.pagarPix)).toHaveLength(0);
  });

  test('PIX-027: código com CRC errado na tela PIX avisa chave ou código inválido', async ({
    enviarPixPage, page,
  }) => {
    await enviarPixPage.abrir();
    await enviarPixPage.continuarComChave(comCrcErrado(CODIGO_COM_VALOR));

    await expect(page.getByText(pix.chaveInvalida)).toBeVisible();
  });
});
