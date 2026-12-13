import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Abre a rota e espera o app terminar de carregar. Na 1ª execução no v2-dev,
 * cliques feitos logo depois do goto se perderam (o app ainda não tinha ligado
 * os eventos), como já tinha acontecido com os campos do login.
 */
export async function abrirRota(page: Page, rota: string): Promise<void> {
  await page.goto(rota);
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined);
}

/** Clica e repete o clique (até ~15 s) enquanto o sinal esperado não aparece. */
export async function clicarAte(alvo: Locator, sinal: Locator, timeout = 15_000): Promise<void> {
  await expect(async () => {
    if (!(await sinal.isVisible())) await alvo.click();
    await expect(sinal).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout });
}
