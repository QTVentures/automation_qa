import path from 'node:path';
import { devices, type PlaywrightTestProject } from '@playwright/test';
import { arquivoDeSessao } from '../auth/sessao';
import { temCredenciais, variaveisObrigatorias } from './credenciais';

/**
 * Um grupo de specs de um produto que roda como um projeto do Playwright.
 * Com `perfil`, os testes já começam logados com a sessão desse perfil.
 */
export interface SuiteDoProduto {
  /** Sufixo do projeto: '' gera "<produto>", 'stage' gera "<produto>-stage". */
  readonly sufixo: string;
  /** Pasta das specs, relativa à pasta do produto. */
  readonly pasta: string;
  readonly perfil?: string;
  /** URL própria da suíte (ex.: produção). Sem ela, vale a baseUrl do produto. */
  readonly baseUrl?: string;
  /** Filtro de tags: só entram os testes que casam (ex.: /@producao/). */
  readonly grep?: RegExp;
  /**
   * Suíte sob demanda: só entra quando esta variável de ambiente vale "1"
   * (ex.: RODAR_PRODUCAO). Assim `npm test` e o CI noturno nunca a rodam por acaso.
   */
  readonly somenteCom?: string;
  /**
   * Bloqueia no navegador toda requisição que grava (POST, PUT, PATCH, DELETE).
   * Lido pelas fixtures via `info.project.metadata.somenteLeitura`.
   */
  readonly somenteLeitura?: boolean;
}

/** Tudo que o config precisa saber de um produto. Cada produto exporta um em produto.ts. */
export interface DefinicaoDeProduto {
  /** Nome curto, minúsculo: vira prefixo dos projetos e das variáveis do .env. */
  readonly nome: string;
  readonly baseUrl: string;
  /** Pasta do produto (use __dirname no produto.ts). */
  readonly pasta: string;
  readonly suites: readonly SuiteDoProduto[];
}

const NAVEGADOR = devices['Desktop Chrome'];

/**
 * Monta os projetos do Playwright de um produto:
 * - "<produto>-setup" faz login uma vez por perfil (auth.setup.ts do produto);
 * - cada suíte vira um projeto, logado quando tem perfil.
 * Suítes que pedem um perfil sem credenciais no .env ficam de fora, com aviso.
 */
export function projetosDo(produto: DefinicaoDeProduto): PlaywrightTestProject[] {
  const suitesAtivas = produto.suites.filter(
    (suite) => suiteLigada(produto, suite) && suiteTemCredenciais(produto, suite),
  );

  // Um setup de login por URL: suítes com baseUrl própria (ex.: produção) logam à parte.
  const setups = new Map<string, { nome: string; perfis: Set<string> }>();
  const setupDa = (suite: SuiteDoProduto) => {
    const url = suite.baseUrl ?? produto.baseUrl;
    if (!setups.has(url)) {
      const nome = url === produto.baseUrl ? `${produto.nome}-setup` : `${produto.nome}-${suite.sufixo}-setup`;
      setups.set(url, { nome, perfis: new Set() });
    }
    return setups.get(url)!;
  };

  const suites = suitesAtivas.map<PlaywrightTestProject>((suite) => {
    const baseURL = suite.baseUrl ?? produto.baseUrl;
    const setup = suite.perfil ? setupDa(suite) : undefined;
    setup?.perfis.add(suite.perfil!);
    return {
      name: suite.sufixo ? `${produto.nome}-${suite.sufixo}` : produto.nome,
      testDir: path.join(produto.pasta, suite.pasta),
      dependencies: setup ? [setup.nome] : [],
      ...(suite.grep ? { grep: suite.grep } : {}),
      metadata: { perfil: suite.perfil, somenteLeitura: Boolean(suite.somenteLeitura) },
      use: {
        ...NAVEGADOR,
        baseURL,
        ...(suite.perfil ? { storageState: arquivoDeSessao(produto.nome, suite.perfil) } : {}),
      },
    };
  });

  const projetosDeSetup = [...setups.entries()].map<PlaywrightTestProject>(([baseURL, setup]) => ({
    name: setup.nome,
    testDir: produto.pasta,
    testMatch: /auth\.setup\.ts$/,
    use: { ...NAVEGADOR, baseURL },
    metadata: { perfis: [...setup.perfis] },
  }));

  return [...projetosDeSetup, ...suites];
}

function suiteLigada(produto: DefinicaoDeProduto, suite: SuiteDoProduto): boolean {
  if (!suite.somenteCom || process.env[suite.somenteCom] === '1') return true;
  // Só avisa quando o projeto foi pedido pelo nome; nas outras execuções ele some calado.
  const nome = `${produto.nome}-${suite.sufixo}`;
  if (process.argv.some((arg) => arg === `--project=${nome}` || arg === nome)) {
    console.warn(`[automation_qa] ${nome} desligado: é sob demanda. Rode com ${suite.somenteCom}=1 (ex.: npm run test:${produto.nome}:${suite.sufixo}).`);
  }
  return false;
}

function suiteTemCredenciais(produto: DefinicaoDeProduto, suite: SuiteDoProduto): boolean {
  if (!suite.perfil || temCredenciais(produto.nome, suite.perfil)) return true;
  if (!process.env.PW_SILENCIAR_AVISOS) {
    console.warn(
      `[automation_qa] ${produto.nome}${suite.sufixo ? `-${suite.sufixo}` : ''} ignorado: ` +
        `preencha ${variaveisObrigatorias(produto.nome, suite.perfil).join(' e ')} no .env.`,
    );
  }
  return false;
}
