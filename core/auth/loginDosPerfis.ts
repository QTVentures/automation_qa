import { test as setup, type Page } from '@playwright/test';
import { credenciaisDe, type Credenciais } from '../config/credenciais';
import { arquivoDeSessao } from './sessao';

export type EstrategiaDeLogin = (page: Page, credenciais: Credenciais) => Promise<void>;

/**
 * Gera um teste de setup por perfil: entra no app com as credenciais do .env
 * e salva a sessão em .auth/. Cada produto só informa COMO entrar (Strategy);
 * o resto (perfis, arquivos, contexto limpo) fica aqui.
 *
 * Os perfis vêm do metadata do projeto "<produto>-setup", montado em core/config/produto.ts.
 */
export function salvarSessaoDosPerfis(produto: string, entrar: EstrategiaDeLogin): void {
  setup(`login de ${produto} por perfil`, async ({ browser }, info) => {
    const perfis = (info.project.metadata?.perfis ?? []) as string[];

    for (const perfil of perfis) {
      await setup.step(`Perfil ${perfil}`, async () => {
        const contexto = await browser.newContext({ baseURL: info.project.use.baseURL });
        const page = await contexto.newPage();
        await entrar(page, credenciaisDe(produto, perfil));
        await contexto.storageState({ path: arquivoDeSessao(produto, perfil) });
        await contexto.close();
      });
    }
  });
}
