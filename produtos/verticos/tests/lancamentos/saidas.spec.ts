import { test, expect } from '../../fixtures';
import { TEXTOS } from '../../textos';

const { saidas, lancamento } = TEXTOS;

/**
 * Saídas: validação do formulário e do rateio sem salvar (plano: SAI-001,
 * SAI-005; spec de rateio QTV-1858). Nada é salvo: o teste nunca passa da primeira etapa.
 */
test.describe('Saídas', { tag: ['@regressivo', '@verticos', '@saidas', '@producao'] }, () => {
  test.beforeEach(async ({ saidasPage }) => {
    await saidasPage.abrir();
    await saidasPage.abrirCriacao();
    await expect(saidasPage.gaveta.aba(lancamento.abaInformacoes)).toBeVisible();
  });

  test('SAI-001 | Triste — Obrigatórios marcados com * e vazios não deixam avançar', async ({ saidasPage, compararTela }) => {
    const { gaveta } = saidasPage;

    for (const rotulo of [saidas.campoNome, lancamento.campoEmpresa, lancamento.campoCompetencia, saidas.campoTipo, saidas.campoCategoria]) {
      await expect(gaveta.rotuloObrigatorio(rotulo), `"${rotulo}" deveria ter *`).toBeVisible();
    }
    for (const rotulo of [lancamento.campoCentroDeCusto, lancamento.campoCodigoDeReferencia]) {
      await expect(gaveta.rotuloOpcional(rotulo), `"${rotulo}" é opcional`).toBeVisible();
    }

    await compararTela('saidas-formulario-novo');

    await gaveta.avancar();

    // Continua em Informações: o "Vencimento" da aba Condição de Pagamento não aparece.
    await expect(gaveta.campo(saidas.campoNome)).toBeVisible();
    await expect(gaveta.rotuloObrigatorio(saidas.campoVencimento)).toBeHidden();
  });

  test('SAI-005 | Triste — Perfil de rateio sem soma de 100% não pode ser salvo', async ({ saidasPage }) => {
    await saidasPage.habilitarRateio();
    await expect(saidasPage.botaoNovoPerfil).toBeVisible();

    await saidasPage.abrirNovoPerfil();
    await expect(saidasPage.modalDePerfil).toBeVisible();
    // Modal novo, sem linhas preenchidas: soma 0%, "Salvar" desabilitado (QTV-1858).
    await expect(saidasPage.botaoSalvarPerfil).toBeDisabled();

    await saidasPage.fecharModalDePerfil();
    await expect(saidasPage.modalDePerfil).toBeHidden();
  });
});
