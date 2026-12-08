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
  const suitesAtivas = produto.suites.filter((suite) => suiteTemCredenciais(produto, suite));
  const perfis = [...new Set(suitesAtivas.flatMap((s) => (s.perfil ? [s.perfil] : [])))];
  const nomeDoSetup = `${produto.nome}-setup`;

  const setup: PlaywrightTestProject[] = perfis.length
    ? [{
        name: nomeDoSetup,
        testDir: produto.pasta,
        testMatch: /auth\.setup\.ts$/,
        use: { ...NAVEGADOR, baseURL: produto.baseUrl },
        metadata: { perfis },
      }]
    : [];

  const suites = suitesAtivas.map<PlaywrightTestProject>((suite) => ({
    name: suite.sufixo ? `${produto.nome}-${suite.sufixo}` : produto.nome,
    testDir: path.join(produto.pasta, suite.pasta),
    dependencies: suite.perfil ? [nomeDoSetup] : [],
    use: {
      ...NAVEGADOR,
      baseURL: produto.baseUrl,
      ...(suite.perfil ? { storageState: arquivoDeSessao(produto.nome, suite.perfil) } : {}),
    },
  }));

  return [...setup, ...suites];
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
