import { test, expect } from '../../../fixtures';
import { API } from '../../../api/endpoints';
import { CONTA_SIMULADA, STATUS_DE_RECUSA, umRecebedor, umUsuario } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { regexDeReais } from '../../../../../core/dinheiro';
import { TEXTOS } from '../../../textos';

const { pix, rotas } = TEXTOS;

const VALOR_DO_PIX = 7;
const TARIFA = 0.5;
const SALDO_SUFICIENTE = 100;
const RECEBEDOR = umRecebedor().build();

/** F07 · PIX por chave (GDX-1108). P0: move dinheiro. */
test.describe('PIX por chave', { tag: ['@regressivo', '@globaldex', '@pix'] }, () => {
  test.describe('com recebedor encontrado e saldo suficiente', () => {
    test.beforeEach(async ({ page, backend }) => {
      await entrarNoApp(page, backend, { saldo: SALDO_SUFICIENTE });
      await backend.recebedorEncontrado(RECEBEDOR);
      await backend.tarifaDe(VALOR_DO_PIX, TARIFA);
      await backend.semPasskeys();
    });

    test('PIX-001/002/003: envia R$ 7,00 e só mostra "Pronto!" depois de liquidado', { tag: '@smoke' }, async ({
      enviarPixPage, valorPixPage, revisaoPixPage, resultadoPixPage, backend, api, page,
    }) => {
      await test.step('Dado que a invoice fica em processamento antes de ser paga', async () => {
        await backend.pagamentoAceitoComStatus(['WAITING_WITHDRAW', 'WAITING_WITHDRAW', 'PAID'], 1_500);
      });

      await test.step('Quando escolho o recebedor pela chave', async () => {
        await enviarPixPage.abrir();
        await expect(enviarPixPage.titulo).toBeVisible();
        await enviarPixPage.continuarComChave(RECEBEDOR.key);
      });

      await test.step('E informo R$ 7,00 e reviso', async () => {
        await expect(valorPixPage.titulo).toBeVisible();
        await valorPixPage.revisarEnvioDe(VALOR_DO_PIX);
        await expect(revisaoPixPage.titulo).toBeVisible();
        await expect(page.getByText(regexDeReais(VALOR_DO_PIX)).first()).toBeVisible();
        await expect(revisaoPixPage.tarifas).toBeVisible();
      });

      await test.step('E confirmo com o código de 6 dígitos', async () => {
        await revisaoPixPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);
        await expect(resultadoPixPage.pronto, 'Não pode dizer "Pronto!" durante o processamento').toHaveCount(0);
      });

      await test.step('Então vejo "Pronto!" só depois do status PAID', async () => {
        await expect(resultadoPixPage.pronto).toBeVisible();
        expect(api.chamadasDe(API.statusInvoice).length).toBeGreaterThanOrEqual(3);
        await expect(page).toHaveURL(new RegExp(`${rotas.sucessoPix}$`));
      });

      await test.step('E o valor enviado ao back é 7, não 700 (V1)', async () => {
        expect(api.ultimaChamadaDe(API.tarifaPix)?.corpo).toMatchObject({ amount: VALOR_DO_PIX });
        expect(api.ultimaChamadaDe(API.consultaPix)?.corpo).toMatchObject({ amount: VALOR_DO_PIX });
        expect(api.ultimaChamadaDe(API.pagarPix)?.corpo).toMatchObject({
          amount: VALOR_DO_PIX,
          key: RECEBEDOR.key,
          code: CONTA_SIMULADA.codigoDoisFatores,
        });
      });

      await test.step('E saldo, limites e extrato são recarregados depois do pagamento (X4, S2)', async () => {
        const pagamento = api.ultimaChamadaDe(API.pagarPix)!;
        for (const endpoint of [API.usuarioLogado, API.saldo, API.limites, API.invoices]) {
          expect(api.chamadasDepoisDe(pagamento, endpoint), `${endpoint.caminho} recarregado`).not.toHaveLength(0);
        }
      });
    });

    for (const status of STATUS_DE_RECUSA) {
      test(`PIX-004: recusa ${status} depois de aceitar não mostra "Pronto!" nem comprovante`, async ({
        enviarPixPage, valorPixPage, revisaoPixPage, resultadoPixPage, backend,
      }) => {
        await backend.pagamentoAceitoComStatus(['WAITING_WITHDRAW', status]);

        await enviarPixPage.abrir();
        await enviarPixPage.continuarComChave(RECEBEDOR.key);
        await valorPixPage.revisarEnvioDe(VALOR_DO_PIX);
        await revisaoPixPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

        await expect(resultadoPixPage.falha).toBeVisible();
        await expect(resultadoPixPage.pronto).toHaveCount(0);
        await expect(resultadoPixPage.compartilharComprovante).toHaveCount(0);
      });
    }

    test('PIX-003: /pix/pay sem id da invoice não mostra "Pronto!" e leva ao extrato', async ({
      enviarPixPage, valorPixPage, revisaoPixPage, resultadoPixPage, backend, page,
    }) => {
      // Bug aberto GDX-1101 (item 2): sem id UUID, o "Pronto!" sai sem buscar o status.
      test.fail();
      await backend.pagamentoAceitoSemId();
      await backend.extratoCom([]);

      await enviarPixPage.abrir();
      await enviarPixPage.continuarComChave(RECEBEDOR.key);
      await valorPixPage.revisarEnvioDe(VALOR_DO_PIX);
      await revisaoPixPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

      await expect(page).toHaveURL(new RegExp(`${rotas.extrato}$`));
      await expect(resultadoPixPage.pronto).toHaveCount(0);
      await expect(resultadoPixPage.compartilharComprovante).toHaveCount(0);
    });

    test('PIX-014: código 2FA errado avisa e continua na revisão', async ({
      enviarPixPage, valorPixPage, revisaoPixPage, resultadoPixPage, backend, page,
    }) => {
      await backend.pagamentoRecusadoPorCodigoErrado();

      await enviarPixPage.abrir();
      await enviarPixPage.continuarComChave(RECEBEDOR.key);
      await valorPixPage.revisarEnvioDe(VALOR_DO_PIX);
      await revisaoPixPage.confirmarComCodigo('000000');

      await expect(page.getByText(pix.pixNaoConcluido)).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`${rotas.revisaoPix}$`));
      await expect(resultadoPixPage.pronto).toHaveCount(0);
    });

    test('PIX-015: duplo clique no "Confirmar pagamento" envia um único /pix/pay', async ({
      enviarPixPage, valorPixPage, revisaoPixPage, resultadoPixPage, backend, api,
    }) => {
      await backend.pagamentoAceitoComStatus(['PAID'], 1_500);

      await enviarPixPage.abrir();
      await enviarPixPage.continuarComChave(RECEBEDOR.key);
      await valorPixPage.revisarEnvioDe(VALOR_DO_PIX);
      await revisaoPixPage.botaoConfirmarTransferencia.click();
      await revisaoPixPage.campoCodigo.fill(CONTA_SIMULADA.codigoDoisFatores);
      await revisaoPixPage.botaoConfirmarPagamento.dblclick();

      await expect(resultadoPixPage.pronto).toBeVisible();
      expect(api.chamadasDe(API.pagarPix)).toHaveLength(1);
    });

    test('PIX-012: falha de rede no cálculo da tarifa pede para tentar de novo', async ({
      enviarPixPage, valorPixPage, backend, page,
    }) => {
      await backend.tarifaFalhaNaRede();

      await enviarPixPage.abrir();
      await enviarPixPage.continuarComChave(RECEBEDOR.key);
      await valorPixPage.revisarEnvioDe(VALOR_DO_PIX);

      await expect(page.getByText(pix.tarifaFalhaRede)).toBeVisible();
    });

    test('PIX-012: tarifa recusada por dados (4xx) orienta a conferir ou falar com o suporte', async ({
      enviarPixPage, valorPixPage, backend, page,
    }) => {
      await backend.tarifaRecusadaPorDados();

      await enviarPixPage.abrir();
      await enviarPixPage.continuarComChave(RECEBEDOR.key);
      await valorPixPage.revisarEnvioDe(VALOR_DO_PIX);

      await expect(page.getByText(pix.tarifaFalhaDados)).toBeVisible();
    });
  });

  test('PIX-005: chave inexistente avisa que o recebedor não foi encontrado', async ({
    page, backend, enviarPixPage,
  }) => {
    await entrarNoApp(page, backend);
    await backend.recebedorInexistente();

    await enviarPixPage.abrir();
    await enviarPixPage.informarChave('naoexiste@exemplo.com');

    await expect(page.getByText(pix.recebedorNaoEncontrado)).toBeVisible();
  });

  test('PIX-006: texto que não é chave nem código é recusado', async ({ page, backend, enviarPixPage }) => {
    await entrarNoApp(page, backend);
    await backend.recebedorEncontrado(RECEBEDOR);

    await enviarPixPage.abrir();
    await enviarPixPage.continuarComChave('isso não é uma chave');

    await expect(page.getByText(pix.chaveInvalida)).toBeVisible();
  });

  test('PIX-009: valor maior que o disponível trava o Revisar', async ({
    page, backend, enviarPixPage, valorPixPage,
  }) => {
    const saldo = 5;
    await entrarNoApp(page, backend, { saldo });
    await backend.recebedorEncontrado(RECEBEDOR);

    await enviarPixPage.abrir();
    await enviarPixPage.continuarComChave(RECEBEDOR.key);
    await valorPixPage.informarValor(saldo + 1);

    await expect(valorPixPage.avisoSaldoInsuficiente).toBeVisible();
    await expect(valorPixPage.botaoRevisar).toBeDisabled();
  });

  test('PIX-010: saldo cobre o valor mas não a tarifa mostra "Fundos insuficientes"', async ({
    page, backend, enviarPixPage, valorPixPage, revisaoPixPage, api,
  }) => {
    await entrarNoApp(page, backend, { saldo: VALOR_DO_PIX });
    await backend.recebedorEncontrado(RECEBEDOR);
    await backend.tarifaDe(VALOR_DO_PIX, TARIFA);
    await backend.semPasskeys();

    await enviarPixPage.abrir();
    await enviarPixPage.continuarComChave(RECEBEDOR.key);
    await valorPixPage.revisarEnvioDe(VALOR_DO_PIX);
    await revisaoPixPage.botaoConfirmarTransferencia.click();

    await expect(revisaoPixPage.avisoFundosInsuficientes).toBeVisible();
    await expect(revisaoPixPage.botaoAdicionarDinheiro).toBeVisible();
    expect(api.chamadasDe(API.pagarPix)).toHaveLength(0);
  });

  test('PIX-013: conta sem 2FA é levada a ativar a verificação e nada é pago', async ({
    page, backend, enviarPixPage, valorPixPage, revisaoPixPage, api,
  }) => {
    await entrarNoApp(page, backend, { usuario: umUsuario().semDoisFatores().build(), saldo: SALDO_SUFICIENTE });
    await backend.recebedorEncontrado(RECEBEDOR);
    await backend.tarifaDe(VALOR_DO_PIX, TARIFA);
    await backend.semPasskeys();

    await enviarPixPage.abrir();
    await enviarPixPage.continuarComChave(RECEBEDOR.key);
    await valorPixPage.revisarEnvioDe(VALOR_DO_PIX);
    await revisaoPixPage.botaoConfirmarTransferencia.click();

    await expect(revisaoPixPage.avisoAtiveDoisFatores).toBeVisible();
    await expect(revisaoPixPage.botaoAtivarVerificacao).toBeVisible();
    await expect(revisaoPixPage.campoCodigo).toHaveCount(0);
    expect(api.chamadasDe(API.pagarPix)).toHaveLength(0);
  });
});
