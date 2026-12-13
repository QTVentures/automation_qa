import { writeFile } from 'node:fs/promises';
import type { Page, TestInfo } from '@playwright/test';

interface Chamada {
  readonly metodo: string;
  readonly url: string;
  readonly status: number;
}

const TIPOS_DE_API = new Set(['fetch', 'xhr']);
const MAXIMO_DE_NAVEGACOES = 40;

/**
 * Diagnóstico de falhas pelo log do CI: anota as chamadas de API (fetch/xhr)
 * com o status e as trocas de URL da página. Quando o teste falha, grava
 * diagnostico.txt com a URL final, a sequência de URLs (mostra loops de
 * redirecionamento), as chamadas agrupadas, os sockets abertos, os erros do
 * console e o texto visível da tela.
 */
export class RegistroDeRede {
  private readonly chamadas: Chamada[] = [];
  private readonly navegacoes: string[] = [];
  private readonly errosDoConsole: string[] = [];
  private readonly pilhasDeErro: string[] = [];
  private readonly sockets = new Map<string, { abertos: number; fechados: number }>();

  constructor(private readonly page: Page) {
    page.on('response', (resposta) => {
      const requisicao = resposta.request();
      if (!TIPOS_DE_API.has(requisicao.resourceType())) return;
      this.chamadas.push({ metodo: requisicao.method(), url: requisicao.url(), status: resposta.status() });
    });
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) this.navegacoes.push(new URL(frame.url()).pathname);
    });
    page.on('console', (mensagem) => {
      if (mensagem.type() === 'error') this.errosDoConsole.push(mensagem.text().slice(0, 200));
    });
    page.on('pageerror', (erro) => {
      this.errosDoConsole.push(`[pageerror] ${erro.message.slice(0, 200)}`);
      if (erro.stack) this.pilhasDeErro.push(erro.stack);
    });
    page.on('websocket', (socket) => {
      const endereco = new URL(socket.url());
      const chave = `${endereco.host}${endereco.pathname}`;
      const contagem = this.sockets.get(chave) ?? { abertos: 0, fechados: 0 };
      contagem.abertos += 1;
      this.sockets.set(chave, contagem);
      socket.on('close', () => (contagem.fechados += 1));
    });
  }

  /** Erros do console sem repetição, com a contagem de cada um. */
  erros(): string {
    const contagem = new Map<string, number>();
    for (const erro of this.errosDoConsole) contagem.set(erro, (contagem.get(erro) ?? 0) + 1);
    return [...contagem.entries()].slice(0, 15).map(([erro, vezes]) => `${String(vezes).padStart(4)}× ${erro}`).join('\n');
  }

  /** Conexões de socket abertas pela página, com quantas foram fechadas. */
  conexoesDeSocket(): string {
    return [...this.sockets.entries()]
      .map(([endereco, { abertos, fechados }]) => `${endereco}: ${abertos} aberta(s), ${fechados} fechada(s)`)
      .join('\n');
  }

  /** Chamadas agrupadas por método, caminho e status, da mais frequente para a menos. */
  resumo(): string {
    const contagem = new Map<string, number>();
    for (const { metodo, url, status } of this.chamadas) {
      const chave = `${metodo} ${new URL(url).pathname} → ${status}`;
      contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
    }
    return [...contagem.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([chave, vezes]) => `${String(vezes).padStart(4)}× ${chave}`)
      .join('\n');
  }

  /** URLs pelas quais a página passou, em ordem (as últimas, se forem muitas). */
  caminhoPercorrido(): string {
    const total = this.navegacoes.length;
    const ultimas = this.navegacoes.slice(-MAXIMO_DE_NAVEGACOES);
    const prefixo = total > MAXIMO_DE_NAVEGACOES ? `(${total} navegações; últimas ${MAXIMO_DE_NAVEGACOES})\n` : '';
    return prefixo + ultimas.join(' → ');
  }

  /**
   * Para o primeiro erro de JavaScript da página, baixa o arquivo do front
   * apontado na pilha e devolve o trecho do código em volta da coluna do erro.
   * Mostra, por exemplo, qual campo de uma resposta da API o app esperava.
   */
  async trechoDoErro(): Promise<string> {
    const pilha = this.pilhasDeErro[0];
    const local = pilha?.match(/(https?:\/\/[^\s)]+\.js):(\d+):(\d+)/);
    if (!local) return '';
    const [, arquivo, linha, coluna] = local;
    try {
      const resposta = await this.page.request.get(arquivo, { timeout: 10_000 });
      const linhas = (await resposta.text()).split('\n');
      const texto = linhas[Number(linha) - 1] ?? '';
      const posicao = Number(coluna) - 1;
      const trecho = texto.slice(Math.max(0, posicao - 500), posicao + 300);
      return `${pilha.split('\n').slice(0, 4).join('\n')}\n--- código em ${new URL(arquivo).pathname}:${linha}:${coluna}\n${trecho}`;
    } catch {
      return `${pilha.split('\n').slice(0, 4).join('\n')}\n(não foi possível baixar ${arquivo})`;
    }
  }

  /**
   * Procura termos (ex.: 'getInvoices', '/pix/fee-quote') no código do front
   * e devolve o código em volta de cada ocorrência. Usa o arquivo do primeiro
   * erro de JavaScript ou, sem erro, o maior script carregado pela página.
   * Os termos vêm de DIAGNOSTICO_TERMOS (separados por vírgula).
   */
  async trechosDoFront(termos: readonly string[], contexto = 350, maximoPorTermo = 2): Promise<string> {
    const arquivo =
      this.pilhasDeErro[0]?.match(/(https?:\/\/[^\s)]+\.js):\d+:\d+/)?.[1] ?? (await this.scriptPrincipal());
    if (!arquivo || termos.length === 0) return '';
    let codigo: string;
    try {
      codigo = await (await this.page.request.get(arquivo, { timeout: 10_000 })).text();
    } catch {
      return `(não foi possível baixar ${arquivo})`;
    }
    const blocos: string[] = [];
    for (const termo of termos) {
      let posicao = codigo.indexOf(termo);
      for (let i = 0; i < maximoPorTermo && posicao >= 0; i++) {
        blocos.push(`=== ${termo} (${i + 1})\n${codigo.slice(Math.max(0, posicao - contexto), posicao + contexto)}`);
        posicao = codigo.indexOf(termo, posicao + termo.length);
      }
      if (codigo.indexOf(termo) < 0) blocos.push(`=== ${termo}: não encontrado`);
    }
    return blocos.join('\n');
  }

  /** Endereço do primeiro script da página (o bundle principal em apps Vite/React). */
  private async scriptPrincipal(): Promise<string | undefined> {
    return this.page
      .locator('script[src]')
      .evaluateAll((scripts) => scripts.map((s) => (s as HTMLScriptElement).src))
      .then((enderecos) => enderecos.find((e) => e.endsWith('.js')))
      .catch(() => undefined);
  }

  /** Grava diagnostico.txt na pasta do teste quando o resultado não foi o esperado. */
  async salvarSeFalhou(info: TestInfo): Promise<void> {
    if (info.status === info.expectedStatus) return;
    const textoDaTela = await this.page
      .locator('body')
      .innerText({ timeout: 2_000 })
      .then((texto) => texto.replace(/\n{2,}/g, '\n').slice(0, 1_500))
      .catch(() => '(não foi possível ler a tela)');

    const conteudo = [
      `URL final: ${this.page.url()}`,
      `Navegações: ${this.caminhoPercorrido() || '(nenhuma)'}`,
      'Chamadas de API:',
      this.resumo() || '(nenhuma)',
      'Sockets:',
      this.conexoesDeSocket() || '(nenhum)',
      'Erros do console:',
      this.erros() || '(nenhum)',
      'Texto da tela:',
      textoDaTela,
      'Trecho do código no primeiro erro de JavaScript:',
      (await this.trechoDoErro()) || '(nenhum)',
    ].join('\n');
    await writeFile(info.outputPath('diagnostico.txt'), conteudo, 'utf8');

    const termos = (process.env.DIAGNOSTICO_TERMOS ?? '').split(',').map((t) => t.trim()).filter(Boolean);
    const trechos = await this.trechosDoFront(termos);
    if (trechos) await writeFile(info.outputPath('trechos-do-front.txt'), trechos, 'utf8');
  }
}
