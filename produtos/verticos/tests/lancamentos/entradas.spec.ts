import { test, expect } from '../../fixtures';
import { TEXTOS } from '../../textos';

const { entradas, lancamento } = TEXTOS;

/**
 * Entradas: validação do formulário sem salvar (plano: ENT-006).
 * Nada é salvo: o teste nunca passa da primeira etapa.
 */
test.describe('Entradas', { tag: ['@regressivo', '@verticos', '@entradas', '@producao'] }, () => {
  test.beforeEach(async ({ entradasPage }) => {
    await entradasPage.abrir();
    await entradasPage.abrirCriacao();
    await expect(entradasPage.gaveta.aba(lancamento.abaInformacoes)).toBeVisible();
  });

  test('ENT-006 | Triste — Obrigatórios marcados com * e vazios não deixam avançar', async ({ entradasPage, compararTela }) => {
    const { gaveta } = entradasPage;

    for (const rotulo of [entradas.campoDescricao, lancamento.campoEmpresa, lancamento.campoCompetencia, entradas.campoFonteDeReceita]) {
      await expect(gaveta.rotuloObrigatorio(rotulo), `"${rotulo}" deveria ter *`).toBeVisible();
    }
    for (const rotulo of [lancamento.campoCentroDeCusto, lancamento.campoCodigoDeReferencia]) {
      await expect(gaveta.rotuloOpcional(rotulo), `"${rotulo}" é opcional`).toBeVisible();
    }

    await compararTela('entradas-formulario-novo');

    await gaveta.avancar();

    // Continua na etapa Informações (conferir no app a mensagem de cada campo).
    await expect(gaveta.campo(entradas.campoDescricao)).toBeVisible();
    await expect(gaveta.campo(entradas.campoDescricao)).toHaveValue('');
  });
});
