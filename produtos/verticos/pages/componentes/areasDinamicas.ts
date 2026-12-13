import type { Locator, Page } from '@playwright/test';

/**
 * Partes da tela que mudam com os dados do dia (tabelas, gráficos, avatar):
 * ficam cobertas na comparação visual, para ela apontar mudança de layout e
 * de componentes, e não de massa. Em produção isso é o que mais varia.
 */
export function areasDinamicas(page: Page): Locator[] {
  return [
    page.locator('table tbody, [role="grid"] [role="rowgroup"]:not(:first-child)'),
    page.locator('canvas, svg.recharts-surface, .apexcharts-canvas, .recharts-wrapper'),
    page.locator('[class*="avatar" i], [aria-label="Opções do usuário"]'),
    // Sino com o contador de não lidas: aparece e some conforme as notificações.
    page.locator('[aria-label^="Notificações"]'),
  ];
}
