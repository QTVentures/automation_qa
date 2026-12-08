import { variavelOpcional } from '../../core/config/ambiente';
import { PERFIL_PADRAO } from '../../core/config/credenciais';
import type { DefinicaoDeProduto } from '../../core/config/produto';

/**
 * GlobalDex — web app Conta Internacional.
 * - "globaldex": front publicado com a API simulada (determinístico, não move dinheiro).
 * - "globaldex-stage": fumaça com login real (GLOBALDEX_PADRAO_* no .env).
 */
export const globaldex: DefinicaoDeProduto = {
  nome: 'globaldex',
  baseUrl: process.env.GLOBALDEX_BASE_URL || 'https://banking.globaldex.io',
  pasta: __dirname,
  suites: [
    { sufixo: '', pasta: 'tests/mock' },
    { sufixo: 'stage', pasta: 'tests/stage', perfil: PERFIL_PADRAO },
  ],
};

/** Host da API: quando definido, chamadas não simuladas nos testes "mock" são bloqueadas. */
export const GLOBALDEX_API_URL = variavelOpcional('GLOBALDEX_API_URL');
