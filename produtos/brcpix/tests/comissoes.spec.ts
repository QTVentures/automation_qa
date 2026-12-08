import { test, expect } from '../fixtures';
import { CONTA_DE_TESTE } from '../data/contaDeTeste';

test.describe('Comissões e Indicações', { tag: ['@regressivo', '@brcpix', '@indicacoes'] }, () => {
  test.describe('Comissões', () => {
    test.beforeEach(async ({ comissoesPage }) => {
      await comissoesPage.abrirComissoes();
    });

    test('CT-COM01 | Feliz — Título "Comissões" visível', async ({ comissoesPage }) => {
      await expect(comissoesPage.tituloComissoes).toBeVisible();
    });

    test('CT-COM02 | Feliz — Código de indicação exibido', async ({ comissoesPage }) => {
      await expect(comissoesPage.codigoIndicacao).toContainText(CONTA_DE_TESTE.prefixoDoCodigoDeIndicacao);
    });

    test('CT-COM03 | Feliz — Botão "Copiar link" visível', async ({ comissoesPage }) => {
      await expect(comissoesPage.btnCopiarLinkComissoes).toBeVisible();
    });

    test('CT-COM04 | Feliz — Total de comissões exibido', async ({ comissoesPage }) => {
      await expect(comissoesPage.totalComissoes).toBeVisible();
    });

    // COM05 e COM06 dependem da conta de teste não ter indicados nem histórico.
    test('CT-COM05 | Feliz — Estado vazio exibe mensagem de indicados', async ({ comissoesPage }) => {
      await expect(comissoesPage.mensagemSemIndicados).toBeVisible();
    });

    test('CT-COM06 | Feliz — Estado vazio exibe mensagem de histórico', async ({ comissoesPage }) => {
      await expect(comissoesPage.mensagemSemRegistros).toBeVisible();
    });
  });

  test.describe('Indicações', () => {
    test.beforeEach(async ({ comissoesPage }) => {
      await comissoesPage.abrirIndicacoes();
    });

    test('CT-IND01 | Feliz — Título "Indicações" visível', async ({ comissoesPage }) => {
      await expect(comissoesPage.tituloIndicacoes).toBeVisible();
    });

    test('CT-IND02 | Feliz — Código de indicação exibido', async ({ comissoesPage }) => {
      await expect(comissoesPage.codigoIndicacaoIndicacoes).toContainText(CONTA_DE_TESTE.prefixoDoCodigoDeIndicacao);
    });

    test('CT-IND03 | Feliz — Botão "Copiar link" visível', async ({ comissoesPage }) => {
      await expect(comissoesPage.btnCopiarLinkIndicacoes).toBeVisible();
    });

    test('CT-IND04 | Feliz — Contagem de contas criadas visível', async ({ comissoesPage }) => {
      await expect(comissoesPage.contasCriadasCount).toBeVisible();
    });

    // IND05 e IND06 dependem da conta de teste ter indicados pendentes.
    test('CT-IND05 | Feliz — Tabela de indicados visível com linhas', async ({ comissoesPage }) => {
      await expect(comissoesPage.tabelaIndicados).toBeVisible();
      await expect(comissoesPage.linhasIndicados.first()).toBeVisible();
    });

    test('CT-IND06 | Feliz — Badge "Pendente" exibido nos indicados', async ({ comissoesPage }) => {
      await expect(comissoesPage.badgePendente).toBeVisible();
    });
  });
});
