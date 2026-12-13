import { test, expect } from '../../../fixtures';
import { API } from '../../../api/endpoints';
import { CHAVE_PARA_O_SALDO, CONTA_SIMULADA, tokensDeSessao } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { regexDeReais } from '../../../../../core/dinheiro';
import { TEXTOS } from '../../../textos';

const { encerramento, rotas } = TEXTOS;

const SALDO = 1_234.56;
const url = (rota: string) => new RegExp(`${rota}$`);

/** F26 · Encerramento de conta (GDX-1127). P0: o saldo vai para a chave do cliente; dinheiro pode ficar preso. */
test.describe('Encerramento de conta', { tag: ['@regressivo', '@globaldex', '@encerramento'] }, () => {
  test.describe('com saldo e pedido de encerramento aberto', () => {
    test.beforeEach(async ({ page, backend, encerramentoPage }) => {
      await entrarNoApp(page, backend, { saldo: SALDO });
      await backend.pedidoDeEncerramentoAberto(SALDO);
      await encerramentoPage.abrir();
      await expect(encerramentoPage.pergunta).toBeVisible();
    });

    test('ENC-001: "Por que você quer encerrar?" lista os quatro motivos e "Continuar"', async ({ encerramentoPage }) => {
      for (const motivo of encerramento.motivos) {
        await expect(encerramentoPage.motivo(motivo)).toBeVisible();
      }
      await expect(encerramentoPage.botaoContinuar).toBeVisible();
    });

    test('ENC-002: com saldo, avisa e oferece "Transferir saldo", que leva ao PIX', async ({ encerramentoPage, page }) => {
      await encerramentoPage.escolherMotivoEContinuar();

      await expect(encerramentoPage.voceAindaTemSaldo).toBeVisible();
      await expect(page).toHaveURL(url(rotas.encerramentoSaldo));
      await expect(encerramentoPage.botaoVoltar).toBeVisible();
      await expect(encerramentoPage.botaoEncerrarMesmoComSaldo).toBeVisible();

      await encerramentoPage.botaoTransferirSaldo.click();
      await expect(page).toHaveURL(url(rotas.enviarPix));
    });

    test('ENC-003: o saldo do aviso aparece em reais, não em dólar', async ({ encerramentoPage }) => {
      // Bug aberto GDX-1131: o aviso monta o texto com o prefixo "US$" fixo.
      test.fail();
      await encerramentoPage.escolherMotivoEContinuar();

      await expect(encerramentoPage.voceAindaTemSaldo).toBeVisible();
      await expect(encerramentoPage.avisoDeSaldo(regexDeReais(SALDO))).toBeVisible();
    });

    test('ENC-006: "Encerrar mesmo com saldo" pede a confirmação de que não pode ser desfeito', async ({
      encerramentoPage, api,
    }) => {
      await encerramentoPage.escolherMotivoEContinuar();
      await encerramentoPage.botaoEncerrarMesmoComSaldo.click();

      await expect(encerramentoPage.tituloEncerrarConta).toBeVisible();
      await expect(encerramentoPage.naoPodeSerDesfeita).toBeVisible();
      await expect(encerramentoPage.botaoSimEncerrar).toBeVisible();
      await expect(encerramentoPage.botaoNaoManter).toBeVisible();
      expect(api.chamadasDe(API.saqueDoEncerramento)).toHaveLength(0);
    });

    test('ENC-007: chave de mesma titularidade e código 2FA encerram a conta e "Sair" apaga a sessão', { tag: '@smoke' }, async ({
      encerramentoPage, entrarPage, backend, api, page,
    }) => {
      await backend.chaveDoEncerramento('APPROVED');
      await backend.saqueDoEncerramentoAceito();

      await test.step('Quando confirmo o encerramento e informo a chave de mesma titularidade', async () => {
        await encerramentoPage.escolherMotivoEContinuar();
        await encerramentoPage.botaoEncerrarMesmoComSaldo.click();
        await encerramentoPage.botaoSimEncerrar.click();
        await encerramentoPage.informarChave(CHAVE_PARA_O_SALDO.key);
      });

      await test.step('E confirmo com o código 2FA', async () => {
        await expect.poll(() => api.chamadasDe(API.chaveDoEncerramento).length).toBe(1);
        await encerramentoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);
        await expect(encerramentoPage.contaEncerrada).toBeVisible();
        await expect(page).toHaveURL(url(rotas.encerramentoConcluido));
      });

      await test.step('Então a chave foi enviada antes do saque, e o saque levou o código', async () => {
        const chave = api.ultimaChamadaDe(API.chaveDoEncerramento)!;
        const saque = api.ultimaChamadaDe(API.saqueDoEncerramento)!;
        expect(chave.corpo).toMatchObject(CHAVE_PARA_O_SALDO);
        expect(saque.corpo).toMatchObject({ code: CONTA_SIMULADA.codigoDoisFatores });
        expect(chave.ordem).toBeLessThan(saque.ordem);
        expect(api.chamadasDe(API.saqueDoEncerramento)).toHaveLength(1);
      });

      await test.step('E "Sair" leva ao "Entrar" sem tokens guardados', async () => {
        await encerramentoPage.botaoSair.click();
        await expect(page).toHaveURL(url(rotas.entrar));
        await expect(entrarPage.botaoEntrar).toBeVisible();
        const armazenado = await encerramentoPage.armazenamentoDoNavegador();
        const { token, refresh_token } = tokensDeSessao();
        expect(armazenado).not.toContain(token);
        expect(armazenado).not.toContain(refresh_token);
      });
    });

    test('ENC-008: chave de outra titularidade fica em análise e nada é sacado', async ({
      encerramentoPage, backend, api, page,
    }) => {
      await backend.chaveDoEncerramento('PENDING_REVIEW');
      await backend.saqueDoEncerramentoAceito();

      await encerramentoPage.escolherMotivoEContinuar();
      await encerramentoPage.botaoEncerrarMesmoComSaldo.click();
      await encerramentoPage.botaoSimEncerrar.click();
      await encerramentoPage.informarChave('outra.pessoa@exemplo.com');

      await expect(page.getByText(encerramento.chaveEmAnalise)).toBeVisible();
      await expect(encerramentoPage.contaEncerrada).toHaveCount(0);
      expect(api.chamadasDe(API.saqueDoEncerramento)).toHaveLength(0);
    });

    test('ENC-010: erro ao validar a chave avisa e não segue para o código', async ({
      encerramentoPage, backend, api, page,
    }) => {
      await backend.chaveDoEncerramentoFalha();

      await encerramentoPage.escolherMotivoEContinuar();
      await encerramentoPage.botaoEncerrarMesmoComSaldo.click();
      await encerramentoPage.botaoSimEncerrar.click();
      await encerramentoPage.informarChave(CHAVE_PARA_O_SALDO.key);

      await expect(page.getByText(encerramento.erroNaChave)).toBeVisible();
      expect(api.chamadasDe(API.saqueDoEncerramento)).toHaveLength(0);
    });

    test('ENC-010: código errado avisa e não encerra a conta', async ({ encerramentoPage, backend, page }) => {
      await backend.chaveDoEncerramento('APPROVED');
      await backend.saqueDoEncerramentoComCodigoErrado();

      await encerramentoPage.escolherMotivoEContinuar();
      await encerramentoPage.botaoEncerrarMesmoComSaldo.click();
      await encerramentoPage.botaoSimEncerrar.click();
      await encerramentoPage.informarChave(CHAVE_PARA_O_SALDO.key);
      await encerramentoPage.confirmarComCodigo('000000');

      await expect(page.getByText(encerramento.codigoInvalido)).toBeVisible();
      await expect(encerramentoPage.contaEncerrada).toHaveCount(0);
    });
  });

  test('ENC-004: sem saldo, pula o aviso e vai direto ao "Encerrar conta"', async ({
    page, backend, encerramentoPage,
  }) => {
    await entrarNoApp(page, backend, { saldo: 0 });
    await backend.pedidoDeEncerramentoAberto(0);

    await encerramentoPage.abrir();
    await encerramentoPage.escolherMotivoEContinuar();

    await expect(encerramentoPage.tituloEncerrarConta).toBeVisible();
    await expect(encerramentoPage.voceAindaTemSaldo).toHaveCount(0);
  });

  test('ENC-009: chave já aprovada abre direto no passo do código', async ({
    page, backend, encerramentoPage, api,
  }) => {
    await entrarNoApp(page, backend, { saldo: 0 });
    await backend.pedidoDeEncerramentoAberto(0, 'APPROVED');
    await backend.saqueDoEncerramentoAceito();

    await encerramentoPage.abrir();
    await encerramentoPage.escolherMotivoEContinuar();
    await encerramentoPage.botaoSimEncerrar.click();
    await encerramentoPage.confirmarComCodigo(CONTA_SIMULADA.codigoDoisFatores);

    await expect(encerramentoPage.contaEncerrada).toBeVisible();
    expect(api.chamadasDe(API.chaveDoEncerramento)).toHaveLength(0);
    expect(api.ultimaChamadaDe(API.saqueDoEncerramento)?.corpo).toMatchObject({ code: CONTA_SIMULADA.codigoDoisFatores });
  });
});
