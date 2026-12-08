import { test, expect } from '../../../fixtures';
import { API } from '../../../api/endpoints';
import { CONTA_SIMULADA, umRecebedor } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { TEXTOS } from '../../../textos';

const { arroba } = TEXTOS;

const VALOR = 7;
const ARROBA = 'fulano';
const NOME = 'Fulano de Tal';

/** F10 · PIX por @ (GDX-1111). P0: move dinheiro. */
test.describe('PIX por @', { tag: ['@regressivo', '@globaldex', '@pix'] }, () => {
  test.beforeEach(async ({ page, backend, enviarPixPage, pagarPorArrobaPage }) => {
    await entrarNoApp(page, backend, { saldo: 100 });
    await backend.tarifaDe(VALOR, 0.5);
    await backend.semPasskeys();
    await backend.recebedorEncontrado(umRecebedor().comChave(`@${ARROBA}`, 'RANDOM_KEY').build());

    await enviarPixPage.abrir();
    await enviarPixPage.botaoPagarPorArroba.click();
    await expect(pagarPorArrobaPage.titulo).toBeVisible();
  });

  test('PIX-029: @ encontrado recebe o PIX com a chave @fulano', { tag: '@smoke' }, async ({
    pagarPorArrobaPage, valorPixPage, revisaoPixPage, resultadoPixPage, backend, api,
  }) => {
    await backend.arrobaEncontrado(ARROBA, NOME);
    await backend.pagamentoAceitoComStatus(['PAID']);

    await test.step('Quando busco o @ e escolho o usuário encontrado', async () => {
      await pagarPorArrobaPage.escolher(ARROBA, NOME);
      expect(api.ultimaChamadaDe(API.buscarArroba)?.url).toMatch(new RegExp(`/merchant/nickname/${ARROBA}$`));
    });

    await test.step('E envio R$ 7,00 com o código 2FA', async () => {
      await expect(valorPixPage.titulo).toBeVisible();
      await valorPixPage.revisarEnvioDe(VALOR);
      await revisaoPixPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);
    });

    await test.step('Então o PIX sai para @fulano e vejo "Pronto!"', async () => {
      await expect(resultadoPixPage.pronto).toBeVisible();
      expect(api.ultimaChamadaDe(API.pagarPix)?.corpo).toMatchObject({ key: `@${ARROBA}`, amount: VALOR });
    });
  });

  test('PIX-030: @ inexistente avisa e nada é pago', async ({ pagarPorArrobaPage, backend, api }) => {
    await backend.arrobaInexistente();

    await pagarPorArrobaPage.buscar('naoexiste');

    await expect(pagarPorArrobaPage.avisoNaoEncontrado).toBeVisible();
    expect(api.chamadasDe(API.pagarPix)).toHaveLength(0);
  });

  for (const invalido of ['ab', 'ful@no!']) {
    test(`PIX-031: "${invalido}" pede só letras e números de 3 a 32 caracteres`, async ({ pagarPorArrobaPage }) => {
      await pagarPorArrobaPage.buscar(invalido);
      await expect(pagarPorArrobaPage.avisoFormatoInvalido).toBeVisible();
    });
  }

  test('PIX-032: @ de outro bolsão é recusado e o Confirmar fica travado (E9)', async ({
    pagarPorArrobaPage, valorPixPage, revisaoPixPage, backend, api, page,
  }) => {
    await backend.arrobaEncontrado(ARROBA, NOME);
    await backend.arrobaNaoResolvivel();

    await pagarPorArrobaPage.escolher(ARROBA, NOME);
    await valorPixPage.revisarEnvioDe(VALOR);

    await expect(revisaoPixPage.avisoArrobaRecusado).toBeVisible();
    await expect(page.getByText(arroba.orientacaoRecusa)).toBeVisible();
    await expect(revisaoPixPage.botaoConfirmarTransferencia).toBeDisabled();
    expect(api.chamadasDe(API.pagarPix)).toHaveLength(0);
  });
});
