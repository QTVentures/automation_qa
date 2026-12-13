import type { DefinicaoDeProduto } from '../../core/config/produto';

/**
 * Verticos — ERP financeiro (VerticoSys). Testes contra o ambiente de
 * desenvolvimento real, logados com a conta do .env
 * (VERTICOS_ADMIN_EMAIL / VERTICOS_ADMIN_SENHA).
 *
 * O v2-dev é compartilhado e ainda não há API para limpar massa (dúvida D-12
 * do plano): nesta suíte só entram testes de leitura, navegação e validação
 * de formulário que não gravam dados.
 */
/**
 * Perfis de acesso da Verticos com conta de teste no .env
 * (VERTICOS_<PERFIL>_EMAIL / _SENHA). Para testar com outro perfil, declare
 * uma suíte com ele abaixo.
 */
export const PERFIS_VERTICOS = {
  admin: 'ADMIN',
  gerenteCobranca: 'GERENTE_COBRANCA',
  /** Conta de produção: VERTICOS_ADMIN_PROD_EMAIL / _SENHA. */
  adminProducao: 'ADMIN_PROD',
} as const;

/** Variável que liga o regressivo de produção (o script test:verticos:prod já define). */
export const LIGA_PRODUCAO = 'RODAR_PRODUCAO';

export const verticos: DefinicaoDeProduto = {
  nome: 'verticos',
  baseUrl: process.env.VERTICOS_BASE_URL || 'https://v2-dev.verticosys.com',
  pasta: __dirname,
  suites: [
    { sufixo: '', pasta: 'tests', perfil: PERFIS_VERTICOS.admin },
    /**
     * Regressivo em PRODUÇÃO, sob demanda: `npm run test:verticos:prod`.
     * - Só roda com RODAR_PRODUCAO=1 (nunca no `npm test` nem no CI noturno).
     * - Só os testes marcados com @producao (leitura, navegação e validação de formulário).
     * - Somente leitura: o navegador aborta todo POST/PUT/PATCH/DELETE depois do login
     *   (core/http/somenteLeitura.ts). Testes que gravam dados não entram aqui sem
     *   autorização explícita do time.
     */
    {
      sufixo: 'prod',
      pasta: 'tests',
      perfil: PERFIS_VERTICOS.adminProducao,
      baseUrl: process.env.VERTICOS_BASE_URL_PROD || 'https://app.verticosys.com',
      grep: /@producao/,
      somenteCom: LIGA_PRODUCAO,
      somenteLeitura: true,
    },
  ],
};
