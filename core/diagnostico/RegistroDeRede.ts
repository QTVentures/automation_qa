import { writeFile } from 'node:fs/promises';
import type { Page, TestInfo } from '@playwright/test';

interface Chamada {
  readonly metodo: string;
  readonly url: string;
  readonly status: number;
}

const TIPOS_DE_API = new Set(['fetch', 'xhr']);

/**
 * Registra as chamadas de API (fetch/xhr) que a página fez, com o status da
 * resposta, para diagnosticar falhas pelo log do CI: chamadas repetidas em
 * excesso, respostas de erro e endpoints inesperados.
 */
export class RegistroDeRede {
  private readonly chamadas: Chamada[] = [];

  constructor(page: Page) {
    page.on('response', (resposta) => {
      const requisicao = resposta.request();
      if (!TIPOS_DE_API.has(requisicao.resourceType())) return;
      this.chamadas.push({ metodo: requisicao.method(), url: requisicao.url(), status: resposta.status() });
    });
  }

  /** Resumo agrupado por método, caminho e status, do mais chamado para o menos. */
  resumo(): string {
    const contagem = new Map<string, number>();
    for (const { metodo, url, status } of this.chamadas) {
      const caminho = new URL(url).pathname;
      const chave = `${metodo} ${caminho} → ${status}`;
      contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
    }
    return [...contagem.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([chave, vezes]) => `${String(vezes).padStart(4)}× ${chave}`)
      .join('\n');
  }

  /** Grava chamadas-api.txt na pasta do teste quando o resultado não foi o esperado. */
  async salvarSeFalhou(info: TestInfo): Promise<void> {
    if (info.status === info.expectedStatus) return;
    await writeFile(info.outputPath('chamadas-api.txt'), this.resumo() || '(nenhuma chamada de API)', 'utf8');
  }
}
