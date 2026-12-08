import type { Page, Request, Route } from '@playwright/test';

export type MetodoHttp = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Um endpoint da API, ex.: { metodo: 'POST', caminho: '/pix/pay' } ou '/invoices/info/:id'. */
export interface Endpoint {
  readonly metodo: MetodoHttp;
  readonly caminho: string;
}

export interface RespostaSimulada {
  readonly status?: number;
  readonly corpo?: unknown;
  /** Atraso antes de responder, para telas de "processando" e cliques repetidos. */
  readonly atrasoMs?: number;
}

/** O que o front mandou numa chamada: usado para registrar e para respostas que dependem da requisição. */
export interface RequisicaoRecebida {
  readonly url: string;
  /** Cabeçalhos com o nome em minúsculas (ex.: 'x-account-context'). */
  readonly cabecalhos: Readonly<Record<string, string>>;
  readonly corpo: unknown;
}

/**
 * Resposta calculada a partir da requisição: para o back que responde pelo
 * cabeçalho (conta em uso) ou pelos parâmetros (página do extrato).
 */
export type RespostaPorRequisicao = (requisicao: RequisicaoRecebida) => RespostaSimulada;

export interface ChamadaRegistrada extends RequisicaoRecebida {
  /** Posição global da chamada no teste: serve para afirmar a ordem entre endpoints. */
  readonly ordem: number;
  readonly endpoint: Endpoint;
}

const TIPOS_DE_REQUISICAO_DE_API = new Set(['fetch', 'xhr']);

/**
 * Simula o back-end interceptando as chamadas de API do front (page.route) e
 * registra cada chamada para os testes afirmarem o payload e a ordem.
 *
 * - Respostas em lista são entregues em sequência; a última se repete
 *   (ex.: WAITING_WITHDRAW → WAITING_WITHDRAW → PAID).
 * - Uma função no lugar da resposta decide pela requisição (cabeçalho, parâmetros).
 * - Só intercepta fetch/xhr, então rotas de tela com o mesmo nome
 *   (ex.: a página /invoices) não são afetadas.
 * - Com `hostDaApi`, chamadas não simuladas a esse host são bloqueadas (501) e
 *   listadas em `chamadasNaoSimuladas`, para o teste nunca bater no back real
 *   sem querer.
 */
export class ApiMock {
  private readonly chamadas: ChamadaRegistrada[] = [];
  private readonly naoSimuladas: string[] = [];
  private readonly filas = new Map<string, RespostaSimulada[] | RespostaPorRequisicao>();
  private contador = 0;

  constructor(
    private readonly page: Page,
    private readonly hostDaApi?: string,
  ) {}

  async iniciar(): Promise<void> {
    if (!this.hostDaApi) return;
    const host = new URL(this.hostDaApi).host;
    // Registrada primeiro: o Playwright consulta a rota mais recente antes,
    // então os endpoints simulados depois têm prioridade sobre este bloqueio.
    await this.page.route(
      (url) => url.host === host,
      async (route) => {
        if (!this.ehChamadaDeApi(route.request())) return route.fallback();
        this.naoSimuladas.push(`${route.request().method()} ${route.request().url()}`);
        await route.fulfill({ status: 501, json: { message: 'Endpoint não simulado no teste' } });
      },
    );
  }

  /** Define (ou troca) as respostas de um endpoint. */
  async simular(
    endpoint: Endpoint,
    respostas: RespostaSimulada | RespostaSimulada[] | RespostaPorRequisicao,
  ): Promise<void> {
    const chave = chaveDo(endpoint);
    const jaInterceptado = this.filas.has(chave);
    this.filas.set(
      chave,
      typeof respostas === 'function' ? respostas : Array.isArray(respostas) ? [...respostas] : [respostas],
    );
    if (jaInterceptado) return;

    const padrao = caminhoParaRegex(endpoint.caminho);
    await this.page.route(
      (url) => padrao.test(url.pathname),
      async (route) => {
        const requisicao = route.request();
        if (!this.ehChamadaDeApi(requisicao) || requisicao.method() !== endpoint.metodo) {
          return route.fallback();
        }
        const chamada = this.registrar(endpoint, requisicao);
        await responder(route, this.proximaResposta(chave, chamada));
      },
    );
  }

  private proximaResposta(chave: string, requisicao: RequisicaoRecebida): RespostaSimulada {
    const fila = this.filas.get(chave)!;
    if (typeof fila === 'function') return fila(requisicao);
    return fila.length > 1 ? fila.shift()! : fila[0];
  }

  /** Todas as chamadas simuladas, na ordem em que aconteceram. */
  get chamadasRegistradas(): readonly ChamadaRegistrada[] {
    return this.chamadas;
  }

  chamadasDe(endpoint: Endpoint): ChamadaRegistrada[] {
    return this.chamadas.filter((c) => chaveDo(c.endpoint) === chaveDo(endpoint));
  }

  ultimaChamadaDe(endpoint: Endpoint): ChamadaRegistrada | undefined {
    return this.chamadasDe(endpoint).at(-1);
  }

  /** Chamadas a `endpoint` feitas depois de `referencia` (útil para conferir refetch). */
  chamadasDepoisDe(referencia: ChamadaRegistrada, endpoint: Endpoint): ChamadaRegistrada[] {
    return this.chamadasDe(endpoint).filter((c) => c.ordem > referencia.ordem);
  }

  get chamadasNaoSimuladas(): readonly string[] {
    return this.naoSimuladas;
  }

  private ehChamadaDeApi(requisicao: Request): boolean {
    return TIPOS_DE_REQUISICAO_DE_API.has(requisicao.resourceType());
  }

  private registrar(endpoint: Endpoint, requisicao: Request): ChamadaRegistrada {
    const chamada: ChamadaRegistrada = {
      ordem: ++this.contador,
      endpoint,
      url: requisicao.url(),
      cabecalhos: requisicao.headers(),
      corpo: lerCorpo(requisicao),
    };
    this.chamadas.push(chamada);
    return chamada;
  }
}

function chaveDo(endpoint: Endpoint): string {
  return `${endpoint.metodo} ${endpoint.caminho}`;
}

async function responder(route: Route, resposta: RespostaSimulada): Promise<void> {
  if (resposta.atrasoMs) await new Promise((r) => setTimeout(r, resposta.atrasoMs));
  await route.fulfill({ status: resposta.status ?? 200, json: resposta.corpo ?? {} });
}

function lerCorpo(requisicao: Request): unknown {
  try {
    return requisicao.postDataJSON();
  } catch {
    return requisicao.postData();
  }
}

/** '/invoices/info/:id' → /\/invoices\/info\/[^/]+$/ (casa o fim do pathname, com ou sem prefixo /api). */
function caminhoParaRegex(caminho: string): RegExp {
  const escapado = caminho
    .split('/')
    .map((parte) => (parte.startsWith(':') ? '[^/]+' : parte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    .join('/');
  return new RegExp(`${escapado}$`);
}
