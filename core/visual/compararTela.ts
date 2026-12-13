import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';

/** Tipos de anotação lidos pelo relatório visual (core/relatorios/RelatorioVisual.ts). */
export const ANOTACAO_TELA_MUDOU = 'tela-mudou';
export const ANOTACAO_TELA_NOVA = 'tela-sem-referencia';
export const ANOTACAO_TELA_IGUAL = 'tela-igual';

export interface OpcoesDeComparacao {
  /** Áreas que mudam sozinhas (tabelas, gráficos, nome do usuário): ficam cobertas na foto. */
  readonly mascarar?: Locator[];
  /**
   * Esconde (sem mudar o tamanho) os textos com números: valores, datas,
   * contadores. Assim a comparação pega layout, rótulos e componentes, e não
   * o dado do dia. Padrão: true.
   */
  readonly ocultarNumeros?: boolean;
  /** Quantos pixels diferentes tolerar. Padrão: 100. */
  readonly tolerancia?: number;
  readonly paginaInteira?: boolean;
}

const MARCA = 'data-qa-dinamico';
/** Pixels diferentes tolerados: absorve serrilhado de fonte, mas pega um botão ou campo novo. */
const TOLERANCIA_PADRAO = 100;

/**
 * Tira a foto da tela e compara com a referência aprovada (pasta
 * `<spec>-snapshots/`, uma por projeto e sistema operacional).
 *
 * A diferença visual NÃO derruba o teste. O teste continua julgando o
 * funcionamento pelas asserções dele; a foto só responde "a tela mudou?":
 *  - teste falhou                    → erro (algo quebrou);
 *  - teste passou e a tela mudou     → "tela mudou": revisar se é novidade
 *                                       (aprovar com `npm run visual:aprovar`)
 *                                       ou regressão visual (abrir bug);
 *  - sem referência ainda            → a foto de hoje vira a referência.
 * O relatório visual (relatorio-visual/index.html) mostra cada caso com
 * referência, foto atual e diferença lado a lado.
 */
export async function compararTela(
  page: Page,
  nome: string,
  opcoes: OpcoesDeComparacao = {},
  info: TestInfo = test.info(),
): Promise<void> {
  const arquivo = `${nome}.png`;
  await test.step(`Comparação visual: ${nome}`, async () => {
    // Espera dados e fontes: a 1ª referência de Cobranças saiu com a tela ainda carregando.
    await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined);
    await page.evaluate(() => document.fonts.ready.then(() => undefined)).catch(() => undefined);
    if (opcoes.ocultarNumeros ?? true) await marcarTextosComNumeros(page);
    const fotografia = {
      mask: opcoes.mascarar,
      fullPage: opcoes.paginaInteira ?? false,
      animations: 'disabled' as const,
    };
    try {
      const referencia = info.snapshotPath(arquivo, { kind: 'screenshot' });
      if (!fs.existsSync(referencia) || info.config.updateSnapshots === 'all') {
        // Primeira vez (ou aprovação geral): a foto de hoje vira a referência.
        // Feito aqui, e não pelo toHaveScreenshot, porque ele derruba o teste quando falta referência.
        fs.mkdirSync(path.dirname(referencia), { recursive: true });
        const foto = await page.screenshot({ ...fotografia, path: referencia });
        await info.attach(`${nome}-referencia-nova.png`, { body: foto, contentType: 'image/png' });
        info.annotations.push({ type: ANOTACAO_TELA_NOVA, description: nome });
        return;
      }
      await expect(page).toHaveScreenshot(arquivo, {
        ...fotografia,
        maxDiffPixels: opcoes.tolerancia ?? TOLERANCIA_PADRAO,
        timeout: 15_000,
      });
      info.annotations.push({ type: ANOTACAO_TELA_IGUAL, description: nome });
    } catch (erro) {
      // Diferença na tela: registra, anexa referência/atual/diferença e deixa o teste seguir.
      const msg = erro instanceof Error ? erro.message : String(erro);
      info.annotations.push({ type: ANOTACAO_TELA_MUDOU, description: `${nome} — ${resumoDaDiferenca(msg)}` });
    } finally {
      await desmarcar(page);
    }
  });
}

/** Linha que diz quantos pixels mudaram (ou a primeira linha do erro, sem as cores do terminal). */
function resumoDaDiferenca(msg: string): string {
  const linhas = msg.replace(/\u001b\[[0-9;]*m/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  return linhas.find((l) => /pixels/i.test(l)) ?? linhas[0] ?? msg;
}

/** Deixa transparente o texto das folhas que têm dígitos; a caixa continua ocupando o mesmo espaço. */
async function marcarTextosComNumeros(page: Page): Promise<void> {
  await page.evaluate((marca) => {
    const css = document.createElement('style');
    css.id = `${marca}-css`;
    css.textContent = `[${marca}] { color: transparent !important; text-shadow: none !important; }`;
    document.head.appendChild(css);
    const andador = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let no = andador.nextNode(); no; no = andador.nextNode()) {
      if (/\d/.test(no.textContent ?? '') && no.parentElement) no.parentElement.setAttribute(marca, '');
    }
  }, MARCA);
}

async function desmarcar(page: Page): Promise<void> {
  await page
    .evaluate((marca) => {
      document.getElementById(`${marca}-css`)?.remove();
      document.querySelectorAll(`[${marca}]`).forEach((el) => el.removeAttribute(marca));
    }, MARCA)
    .catch(() => undefined);
}
