import { PERFIL_PADRAO } from '../../core/config/credenciais';
import type { DefinicaoDeProduto } from '../../core/config/produto';

/**
 * BrcPix — painel do vendedor (brcpix.to). Testes contra o app real,
 * logados com a conta do .env (BRCPIX_PADRAO_EMAIL / BRCPIX_PADRAO_SENHA).
 */
export const brcpix: DefinicaoDeProduto = {
  nome: 'brcpix',
  baseUrl: process.env.BRCPIX_BASE_URL || 'https://brcpix.to',
  pasta: __dirname,
  suites: [{ sufixo: '', pasta: 'tests', perfil: PERFIL_PADRAO }],
};
