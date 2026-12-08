import { expect, type Page } from '@playwright/test';
import type { BackendSimulado } from '../api/BackendSimulado';
import { EntrarPage } from '../pages/EntrarPage';
import { CONTA_SIMULADA, umUsuario } from '../data/massas';
import { TEXTOS } from '../textos';

type Usuario = ReturnType<ReturnType<typeof umUsuario>['build']>;

export const URL_DA_HOME = new RegExp(`${TEXTOS.rotas.home}$`);

/**
 * Entra no app pela tela "Entrar", com o back simulado, e espera a Home.
 * É o "Dado que estou logado" de todos os fluxos depois do F01.
 */
export async function entrarNoApp(
  page: Page,
  backend: BackendSimulado,
  opcoes: { usuario?: Usuario; saldo?: number } = {},
): Promise<void> {
  await backend.loginSemDoisFatores();
  await backend.contaLogada(opcoes);

  const entrar = new EntrarPage(page);
  await entrar.abrir();
  await entrar.entrarCom(CONTA_SIMULADA.email, CONTA_SIMULADA.senha);
  await expect(page).toHaveURL(URL_DA_HOME);
}
