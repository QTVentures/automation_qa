import { test, expect } from '../../../fixtures';
import { API } from '../../../api/endpoints';
import { CONTA_SIMULADA, umMovimento, umUsuario, type RecusaDeEstorno } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { regexDeReais } from '../../../../../core/dinheiro';
import { TEXTOS } from '../../../textos';

const { estorno, rotas } = TEXTOS;

const BRUTO = 100;
const LIQUIDO = 98.5;
const METADE = BRUTO / 2;
const RECEBIDO = umMovimento().recebido(BRUTO, LIQUIDO).com('Pagador do Estorno').build();
const URL_DO_ESTORNO = new RegExp(`${rotas.estorno}/${RECEBIDO.id}$`);

/** F20 · Devolução (estorno) de PIX recebido (GDX-1121). P0: devolve dinheiro (X13, X16). */
test.describe('Devolução de PIX recebido', { tag: ['@regressivo', '@globaldex', '@devolucao'] }, () => {
  test.describe('conta ACTIVE com 2FA e PIX recebido pago', () => {
    test.beforeEach(async ({ page, backend, comprovantePage, estornoPage }) => {
      await entrarNoApp(page, backend, { saldo: 500, movimentos: [RECEBIDO] });
      await backend.comprovantesDe([RECEBIDO]);
      await backend.semPasskeys();

      await comprovantePage.abrir(RECEBIDO.id);
      await comprovantePage.botaoReembolso.click();
      await expect(estornoPage.titulo).toBeVisible();
    });

    test('DEV-001: estorno parcial com 2FA sai com o id certo, volta ao extrato e recarrega saldo e extrato (X16)', { tag: '@smoke' }, async ({
      estornoPage, backend, api, page,
    }) => {
      const mensagem = 'Devolvendo metade do valor';
      await backend.estornoAceito();

      await test.step('Quando peço o estorno de metade com uma mensagem', async () => {
        await expect(estornoPage.pergunta).toBeVisible();
        await estornoPage.pedirEstornoDe(METADE, mensagem);
        await expect(estornoPage.folhaDeConfirmacao).toBeVisible();
        await expect(estornoPage.explicacaoConfirmacao).toBeVisible();
      });

      await test.step('E confirmo com o código 2FA', async () => {
        await estornoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);
      });

      await test.step('Então vejo "Estorno solicitado" e volto ao extrato', async () => {
        await expect(page.getByText(estorno.estornoSolicitado)).toBeVisible();
        await expect(page.getByText(estorno.pedidoEnviado)).toBeVisible();
        await expect(page).toHaveURL(new RegExp(`${rotas.extrato}$`));
      });

      await test.step('E o estorno saiu para a invoice certa com valor, mensagem e código', async () => {
        const pedido = api.ultimaChamadaDe(API.estornarPix)!;
        expect(api.chamadasDe(API.estornarPix)).toHaveLength(1);
        expect(new URL(pedido.url).pathname).toMatch(new RegExp(`/pix/refund/${RECEBIDO.id}$`));
        expect(pedido.corpo).toMatchObject({ amount: METADE, comment: mensagem, code: CONTA_SIMULADA.codigoDoisFatores });
      });

      await test.step('E extrato, usuário e saldo são recarregados depois do estorno', async () => {
        const pedido = api.ultimaChamadaDe(API.estornarPix)!;
        for (const endpoint of [API.invoices, API.usuarioLogado, API.saldo]) {
          expect(api.chamadasDepoisDe(pedido, endpoint), `${endpoint.caminho} recarregado`).not.toHaveLength(0);
        }
      });
    });

    test('DEV-002: o teto do estorno é o valor bruto recebido, não o líquido (X13)', async ({ estornoPage }) => {
      await expect(estornoPage.disponivel).toContainText(regexDeReais(BRUTO));

      await estornoPage.pedirEstornoDe(BRUTO);

      await expect(estornoPage.folhaDeConfirmacao).toBeVisible();
    });

    test('DEV-003: valor zero pede "Informe um valor maior que zero."', async ({ estornoPage, page, api }) => {
      await estornoPage.pedirEstornoDe(0);

      await expect(page.getByText(estorno.valorZero)).toBeVisible();
      expect(api.chamadasDe(API.estornarPix)).toHaveLength(0);
    });

    test('DEV-004: valor acima do disponível não segue', async ({ estornoPage, page, api }) => {
      await estornoPage.pedirEstornoDe(BRUTO + 0.01);

      await expect(page.getByText(estorno.acimaDoDisponivel)).toBeVisible();
      await expect(estornoPage.folhaDeConfirmacao).toHaveCount(0);
      expect(api.chamadasDe(API.estornarPix)).toHaveLength(0);
    });

    test('DEV-005: mensagem com mais de 140 caracteres é recusada', async ({ estornoPage, page, api }) => {
      await estornoPage.pedirEstornoDe(METADE, 'a'.repeat(141));

      await expect(page.getByText(estorno.mensagemLonga)).toBeVisible();
      expect(api.chamadasDe(API.estornarPix)).toHaveLength(0);
    });

    test('DEV-006: código errado avisa e não volta ao extrato', async ({ estornoPage, backend, page }) => {
      await backend.estornoRecusado('codigoErrado');

      await estornoPage.pedirEstornoDe(METADE);
      await estornoPage.confirmarComCodigo('000000');

      await expect(page.getByText(estorno.codigoInvalido)).toBeVisible();
      await expect(page).toHaveURL(URL_DO_ESTORNO);
      await expect(page.getByText(estorno.estornoSolicitado)).toHaveCount(0);
    });

    for (const [motivo, aviso] of [
      ['saldoInsuficiente', estorno.saldoInsuficiente],
      ['bancoRecusou', estorno.bancoRecusou],
    ] as const satisfies ReadonlyArray<readonly [RecusaDeEstorno, string]>) {
      test(`DEV-008: recusa por ${motivo} avisa "${aviso}" e não volta ao extrato`, async ({
        estornoPage, backend, page,
      }) => {
        await backend.estornoRecusado(motivo);

        await estornoPage.pedirEstornoDe(METADE);
        await estornoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

        await expect(page.getByText(aviso)).toBeVisible();
        await expect(page).toHaveURL(URL_DO_ESTORNO);
      });
    }

    test('DEV-009: estorno repetido (409) avisa "Estorno já registrado"', async ({ estornoPage, backend, page }) => {
      await backend.estornoRecusado('jaRegistrado');

      await estornoPage.pedirEstornoDe(METADE);
      await estornoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

      await expect(page.getByText(estorno.jaRegistrado)).toBeVisible();
      await expect(page.getByText(estorno.jaEstavaSendoEstornada)).toBeVisible();
    });

    test('DEV-010: muitas tentativas (429) avisa e não volta ao extrato', async ({ estornoPage, backend, page }) => {
      await backend.estornoRecusado('muitasTentativas');

      await estornoPage.pedirEstornoDe(METADE);
      await estornoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

      await expect(page.getByText(estorno.muitasTentativas)).toBeVisible();
      await expect(page).toHaveURL(URL_DO_ESTORNO);
    });
  });

  test('DEV-007: sem 2FA nem passkey pede para ativar antes de estornar', async ({
    page, backend, comprovantePage, estornoPage, api,
  }) => {
    await entrarNoApp(page, backend, { usuario: umUsuario().semDoisFatores().build(), saldo: 500 });
    await backend.comprovantesDe([RECEBIDO]);
    await backend.semPasskeys();

    await comprovantePage.abrir(RECEBIDO.id);
    await comprovantePage.botaoReembolso.click();
    await estornoPage.pedirEstornoDe(METADE);

    await expect(page.getByText(estorno.semSegundoFator)).toBeVisible();
    await expect(estornoPage.campoCodigo).toHaveCount(0);
    expect(api.chamadasDe(API.estornarPix)).toHaveLength(0);
  });

  test('DEV-011: conta que não está ACTIVE é levada ao /status/kyc', async ({ page, backend, estornoPage, api }) => {
    await entrarNoApp(page, backend, { usuario: umUsuario().comStatus('PENDING').build() });
    await backend.comprovantesDe([RECEBIDO]);

    await estornoPage.abrir(RECEBIDO.id);

    await expect(page).toHaveURL(new RegExp(`${rotas.statusKyc}$`));
    expect(api.chamadasDe(API.estornarPix)).toHaveLength(0);
  });
});
