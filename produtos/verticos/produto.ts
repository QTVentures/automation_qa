import { PERFIL_PADRAO } from '../../core/config/credenciais';
import type { DefinicaoDeProduto } from '../../core/config/produto';

/**
 * Verticos — ERP financeiro (VerticoSys). Testes contra o ambiente de
 * desenvolvimento real, logados com a conta do .env
 * (VERTICOS_PADRAO_EMAIL / VERTICOS_PADRAO_SENHA).
 *
 * O v2-dev é compartilhado e ainda não há API para limpar massa (dúvida D-12
 * do plano): nesta suíte só entram testes de leitura, navegação e validação
 * de formulário que não gravam dados.
 */
export const verticos: DefinicaoDeProduto = {
  nome: 'verticos',
  baseUrl: process.env.VERTICOS_BASE_URL || 'https://v2-dev.verticosys.com',
  pasta: __dirname,
  suites: [{ sufixo: '', pasta: 'tests', perfil: PERFIL_PADRAO }],
};
