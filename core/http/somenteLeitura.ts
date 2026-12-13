import type { BrowserContext, TestInfo } from '@playwright/test';

/** Métodos que leem. Qualquer outro (POST, PUT, PATCH, DELETE...) é tratado como escrita. */
const METODOS_DE_LEITURA = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Chamadas que usam POST mas não gravam dados de negócio, liberadas mesmo no
 * modo somente leitura: renovação da sessão e telemetria do navegador.
 */
const LIBERADAS = [/refresh[-_]?token/i, /auth\/refresh/i, /sentry|google-analytics|googletagmanager|hotjar|clarity\.ms/i];

/** Tipo da anotação gravada no teste para cada requisição bloqueada. */
export const ANOTACAO_ESCRITA_BLOQUEADA = 'escrita-bloqueada';

/**
 * Trava de segurança para rodar em produção: aborta no navegador toda
 * requisição de escrita antes que ela saia da máquina. Cada bloqueio vira uma
 * anotação "escrita-bloqueada" no teste (aparece no relatório HTML e no
 * relatório visual), para sabermos que tela tentou gravar.
 *
 * Não falha o teste sozinho: se a tela depender da escrita, o próprio teste
 * vai falhar adiante, e a anotação explica o motivo.
 */
export async function bloquearEscritas(contexto: BrowserContext, info: TestInfo): Promise<void> {
  await contexto.route('**/*', async (rota) => {
    const req = rota.request();
    const metodo = req.method().toUpperCase();
    if (METODOS_DE_LEITURA.has(metodo) || LIBERADAS.some((re) => re.test(req.url()))) {
      return rota.fallback();
    }
    const url = new URL(req.url());
    info.annotations.push({
      type: ANOTACAO_ESCRITA_BLOQUEADA,
      description: `${metodo} ${url.origin}${url.pathname}`,
    });
    return rota.abort('blockedbyclient');
  });
}
