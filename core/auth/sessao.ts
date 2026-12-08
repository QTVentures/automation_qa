import path from 'node:path';

/** Contexto sem cookies nem localStorage: para testes de "sem login". */
export const SEM_SESSAO = { cookies: [], origins: [] };

/** Onde fica a sessão salva de um produto/perfil (gerada pelo auth.setup.ts do produto). */
export function arquivoDeSessao(produto: string, perfil: string): string {
  return path.join(process.cwd(), '.auth', `${produto}-${perfil.toLowerCase()}.json`);
}
