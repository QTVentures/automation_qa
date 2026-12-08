/**
 * Credenciais de teste vindas do .env, por produto e perfil.
 *
 * Convenção dos nomes: <PRODUTO>_<PERFIL>_<CAMPO>, tudo em maiúsculas.
 *   BRCPIX_PADRAO_EMAIL, BRCPIX_PADRAO_SENHA
 *   GLOBALDEX_PADRAO_EMAIL, GLOBALDEX_PADRAO_SENHA, GLOBALDEX_PADRAO_TOTP_SECRET
 *   BRCPIX_ADMIN_EMAIL ... (um bloco por perfil novo)
 *
 * Valores nunca ficam no código: só no .env local ou nos secrets do CI.
 */
export interface Credenciais {
  readonly email: string;
  readonly senha: string;
  /** Segredo do autenticador (base32), para gerar o código 2FA. Opcional. */
  readonly totpSecret?: string;
}

export const PERFIL_PADRAO = 'PADRAO';

function nomeDaVariavel(produto: string, perfil: string, campo: string): string {
  return `${produto}_${perfil}_${campo}`.toUpperCase().replace(/[^A-Z0-9_]/g, '_');
}

function ler(produto: string, perfil: string, campo: string): string | undefined {
  const valor = process.env[nomeDaVariavel(produto, perfil, campo)];
  return valor && valor.trim() !== '' ? valor.trim() : undefined;
}

export function variaveisObrigatorias(produto: string, perfil = PERFIL_PADRAO): string[] {
  return ['EMAIL', 'SENHA'].map((campo) => nomeDaVariavel(produto, perfil, campo));
}

export function temCredenciais(produto: string, perfil = PERFIL_PADRAO): boolean {
  return Boolean(ler(produto, perfil, 'EMAIL') && ler(produto, perfil, 'SENHA'));
}

export function credenciaisDe(produto: string, perfil = PERFIL_PADRAO): Credenciais {
  const email = ler(produto, perfil, 'EMAIL');
  const senha = ler(produto, perfil, 'SENHA');
  if (!email || !senha) {
    throw new Error(
      `Credenciais de ${produto}/${perfil} ausentes. Preencha no .env: ${variaveisObrigatorias(produto, perfil).join(', ')}.`,
    );
  }
  return { email, senha, totpSecret: ler(produto, perfil, 'TOTP_SECRET') };
}
