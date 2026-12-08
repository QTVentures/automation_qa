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
} as const;

export const verticos: DefinicaoDeProduto = {
  nome: 'verticos',
  baseUrl: process.env.VERTICOS_BASE_URL || 'https://v2-dev.verticosys.com',
  pasta: __dirname,
  suites: [{ sufixo: '', pasta: 'tests', perfil: PERFIS_VERTICOS.admin }],
};
