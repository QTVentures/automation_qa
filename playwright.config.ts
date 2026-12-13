import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import { projetosDo } from './core/config/produto';
import { PRODUTOS } from './produtos';

/**
 * Os projetos vêm de produtos/index.ts: cada produto declara suas suítes em
 * produtos/<produto>/produto.ts e o config monta setup de login e projetos.
 * Produto novo não mexe neste arquivo.
 */
export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : undefined,
  // No CI, o JSON (arquivo definido por PLAYWRIGHT_JSON_OUTPUT_FILE no workflow)
  // alimenta o relatório do regressivo no Linear.
  // O relatório visual separa "teste falhou" de "tela mudou" (core/relatorios/RelatorioVisual.ts).
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }], ['json'], ['./core/relatorios/RelatorioVisual.ts']]
    : [['list'], ['html', { open: 'never' }], ['./core/relatorios/RelatorioVisual.ts']],
  expect: { timeout: 10_000 },
  use: {
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'core', testDir: './core/tests', use: { ...devices['Desktop Chrome'] } },
    ...PRODUTOS.flatMap(projetosDo),
  ],
});
