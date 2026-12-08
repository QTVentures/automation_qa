import { test, expect } from '../../../fixtures';
import { API, CABECALHO_DA_CONTA, CONTEXTO_DA_CONTA } from '../../../api/endpoints';
import type { ContasCentralENominal } from '../../../api/BackendSimulado';
import type { ApiMock, ChamadaRegistrada } from '../../../../../core/http/ApiMock';
import { umMovimento, umRecebedor } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { regexDeReais } from '../../../../../core/dinheiro';
import { TEXTOS } from '../../../textos';

const { conta } = TEXTOS;

const SALDO_CENTRAL = 1.46;
const SALDO_NOMINAL = 10;
const MOVIMENTO_CENTRAL = umMovimento().recebido(3).com('Pagador da Central').build();
const MOVIMENTO_NOMINAL = umMovimento().recebido(4).com('Pagador da Nominal').build();

const contas = (nominal: Partial<ContasCentralENominal['nominal']> = {}): ContasCentralENominal => ({
  central: { saldo: SALDO_CENTRAL, movimentos: [MOVIMENTO_CENTRAL] },
  nominal: { saldo: SALDO_NOMINAL, movimentos: [MOVIMENTO_NOMINAL], ...nominal },
});

/** Requests que, depois da troca, precisam sair com o cabeçalho da conta escolhida (F06). */
const ENDPOINTS_DA_CONTA = [API.invoices, API.limites, API.usuarioLogado];

function chamadasDaContaDepoisDe(api: ApiMock, marco: number): ChamadaRegistrada[] {
  const caminhos = ENDPOINTS_DA_CONTA.map((e) => `${e.metodo} ${e.caminho}`);
  return api.chamadasRegistradas
    .slice(marco)
    .filter((c) => caminhos.includes(`${c.endpoint.metodo} ${c.endpoint.caminho}`));
}

/** F06 · Troca de conta Central × Nominal (GDX-1107). P0: saldo e extrato separados por conta. */
test.describe('Troca de conta Central × Nominal', { tag: ['@regressivo', '@globaldex', '@conta'] }, () => {
  test.describe('cliente com Central e Nominal ativas', () => {
    test.beforeEach(async ({ page, backend }) => {
      await entrarNoApp(page, backend, { contas: contas() });
    });

    test('CTA-001: "Escolha a conta" lista Nominal e Central, cada uma com o saldo', async ({ perfilPage }) => {
      await perfilPage.abrir();
      await perfilPage.abrirSeletor();

      const { seletor } = perfilPage;
      await expect(seletor.folha).toBeVisible();
      await expect(seletor.explicacao).toBeVisible();
      await expect(seletor.opcaoNominal).toContainText(conta.descricaoNominal);
      await expect(seletor.opcaoNominal).toContainText(regexDeReais(SALDO_NOMINAL));
      await expect(seletor.opcaoCentral).toContainText(conta.descricaoCentral);
      await expect(seletor.opcaoCentral).toContainText(regexDeReais(SALDO_CENTRAL));
    });

    test('CTA-002: marcar a Nominal e fechar sem confirmar não troca a conta', async ({ perfilPage, api }) => {
      await perfilPage.abrir();
      await perfilPage.abrirSeletor();
      await perfilPage.seletor.opcaoNominal.click();
      const marco = api.chamadasRegistradas.length;

      await perfilPage.seletor.fecharSemConfirmar();

      await expect(perfilPage.seletor.folha).toBeHidden();
      await expect(perfilPage.cardContaAtiva).toContainText(conta.central);
      await expect(perfilPage.avisoUsandoNominal).toHaveCount(0);
      for (const chamada of chamadasDaContaDepoisDe(api, marco)) {
        expect(chamada.cabecalhos[CABECALHO_DA_CONTA], chamada.url).not.toBe(CONTEXTO_DA_CONTA.nominal);
      }
    });

    test('CTA-003/005: trocar para a Nominal muda saldo, atividade e o cabeçalho de toda request', { tag: '@smoke' }, async ({
      perfilPage, homePage, api, page,
    }) => {
      let marco = 0;

      await test.step('Quando escolho a Conta Nominal e confirmo', async () => {
        await perfilPage.abrir();
        await perfilPage.abrirSeletor();
        await perfilPage.seletor.opcaoNominal.click();
        marco = api.chamadasRegistradas.length;
        await perfilPage.seletor.botaoContinuarComNominal.click();
        await expect(perfilPage.avisoUsandoNominal).toBeVisible();
      });

      await test.step('Então a Home mostra o saldo e a atividade da Nominal', async () => {
        await homePage.abrir();
        await expect(page.getByText(regexDeReais(SALDO_NOMINAL)).first()).toBeVisible();
        await expect(homePage.linha(MOVIMENTO_NOMINAL.counterparty.name)).toBeVisible();
        await expect(homePage.linha(MOVIMENTO_CENTRAL.counterparty.name)).toHaveCount(0);
      });

      await test.step('E extrato, limites e usuário saem com x-account-context: nominal', async () => {
        const chamadas = chamadasDaContaDepoisDe(api, marco);
        expect(chamadas.some((c) => c.endpoint === API.invoices), 'extrato recarregado').toBe(true);
        for (const chamada of chamadas) {
          expect(chamada.cabecalhos[CABECALHO_DA_CONTA], chamada.url).toBe(CONTEXTO_DA_CONTA.nominal);
        }
      });
    });

    test('CTA-004: a escolha da Nominal sobrevive ao recarregar a página', async ({ perfilPage, api, page }) => {
      await perfilPage.trocarParaNominal();
      await expect(perfilPage.avisoUsandoNominal).toBeVisible();
      const marco = api.chamadasRegistradas.length;

      await page.reload();

      await expect(perfilPage.cardContaAtiva).toContainText(conta.nominal);
      const chamadas = chamadasDaContaDepoisDe(api, marco);
      expect(chamadas, 'requests depois do reload').not.toHaveLength(0);
      for (const chamada of chamadas) {
        expect(chamada.cabecalhos[CABECALHO_DA_CONTA], chamada.url).toBe(CONTEXTO_DA_CONTA.nominal);
      }
    });

    test('CTA-010: trocar de conta tira do extrato as movimentações da conta anterior (S3)', async ({
      perfilPage, extratoPage,
    }) => {
      await extratoPage.abrir();
      await expect(extratoPage.linha(MOVIMENTO_CENTRAL.counterparty.name)).toBeVisible();

      await perfilPage.trocarParaNominal();
      await expect(perfilPage.avisoUsandoNominal).toBeVisible();
      await extratoPage.abrir();

      await expect(extratoPage.linha(MOVIMENTO_NOMINAL.counterparty.name)).toBeVisible();
      await expect(extratoPage.linha(MOVIMENTO_CENTRAL.counterparty.name)).toHaveCount(0);
    });

    test.describe('PIX pela Nominal com a Central sem saldo para o valor', () => {
      const VALOR = 5;
      const RECEBEDOR = umRecebedor().build();

      test.beforeEach(async ({ backend, perfilPage }) => {
        await backend.recebedorEncontrado(RECEBEDOR);
        await backend.tarifaDe(VALOR, 0.5);
        await backend.semPasskeys();
        await perfilPage.trocarParaNominal();
        await expect(perfilPage.avisoUsandoNominal).toBeVisible();
      });

      test('CTA-009: R$ 5,00 pela Nominal não esbarra no saldo de R$ 1,46 da Central (V2, S5)', async ({
        enviarPixPage, valorPixPage, revisaoPixPage,
      }) => {
        await enviarPixPage.abrir();
        await enviarPixPage.continuarComChave(RECEBEDOR.key);

        await expect(valorPixPage.disponivel).toContainText(regexDeReais(SALDO_NOMINAL));
        await valorPixPage.informarValor(VALOR);
        await expect(valorPixPage.botaoRevisar).toBeEnabled();
        await expect(valorPixPage.avisoSaldoInsuficiente).toHaveCount(0);

        await valorPixPage.botaoRevisar.click();
        await revisaoPixPage.botaoConfirmarTransferencia.click();
        await expect(revisaoPixPage.campoCodigo).toBeVisible();
        await expect(revisaoPixPage.avisoFundosInsuficientes).toHaveCount(0);
      });

      test('CTA-012: a "Conta de origem" da revisão segue a Nominal em uso', async ({
        enviarPixPage, valorPixPage, revisaoPixPage,
      }) => {
        // Bug aberto GDX-1099: "Conta de origem" fixa em "BANDEX SERVICOS FINANCEIROS LTDA" para qualquer conta.
        test.fail();
        await enviarPixPage.abrir();
        await enviarPixPage.continuarComChave(RECEBEDOR.key);
        await valorPixPage.revisarEnvioDe(VALOR);

        await expect(revisaoPixPage.contaDeOrigem).toBeVisible();
        await expect(revisaoPixPage.instituicaoFixa).toHaveCount(0);
      });
    });
  });

  test('CTA-001: cliente com a Nominal fora de ACTIVE vê só a Central no seletor', async ({
    page, backend, perfilPage,
  }) => {
    await entrarNoApp(page, backend, { contas: contas({ situacao: 'inativa' }) });

    await perfilPage.abrir();
    await perfilPage.abrirSeletor();

    await expect(perfilPage.seletor.opcaoCentral).toBeVisible();
    await expect(perfilPage.seletor.opcaoNominal).toHaveCount(0);
  });

  test('CTA-007: Nominal recusada pelo provedor some do seletor e o app fica na Central', async ({
    page, backend, perfilPage,
  }) => {
    await entrarNoApp(page, backend, { contas: contas({ situacao: 'recusada' }) });

    await perfilPage.abrir();
    await perfilPage.abrirSeletor();

    await expect(perfilPage.seletor.opcaoCentral).toBeVisible();
    await expect(perfilPage.seletor.opcaoNominal).toHaveCount(0);
    await perfilPage.seletor.fecharSemConfirmar();
    await expect(perfilPage.cardContaAtiva).toContainText(conta.central);
  });

  test('CTA-008: saldo da Nominal ainda carregando aparece como "—"', async ({ page, backend, perfilPage }) => {
    await entrarNoApp(page, backend, { contas: contas({ atrasoDoSaldoMs: 5_000 }) });

    await perfilPage.abrir();
    await perfilPage.abrirSeletor();

    await expect(perfilPage.seletor.opcaoNominal).toContainText(conta.saldoCarregando);
    await expect(perfilPage.seletor.opcaoNominal).toContainText(regexDeReais(SALDO_NOMINAL));
  });
});
