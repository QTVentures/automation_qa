import { test, expect } from '../../fixtures';
import { textoDoMesCorrente } from '../../data/periodo';
import type { AbaDoDashboard } from '../../pages/DashboardPage';
import { TEXTOS } from '../../textos';

const { dashboard } = TEXTOS;

/** Dashboard unificado (plano: DSH-001, DSH-002; VTC-18; spec QTV-1787). */
test.describe('Dashboard', { tag: ['@regressivo', '@verticos', '@dashboard', '@producao'] }, () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.abrir();
    await expect(dashboardPage.titulo).toBeVisible();
  });

  test('DSH-001 | Feliz — Abre na aba Gestão com o período do mês corrente', { tag: '@smoke' }, async ({ dashboardPage, compararTela }) => {
    for (const kpi of dashboard.kpisDaGestao) {
      await expect(dashboardPage.kpi(kpi)).toBeVisible();
    }
    await expect(dashboardPage.periodo(textoDoMesCorrente())).toBeVisible();
    await expect(dashboardPage.seletorDeMoeda).toBeVisible();
    // Só depois de ver a Gestão: os KPIs das outras abas não estão na tela.
    await expect(dashboardPage.kpiDaAba('comercial')).toBeHidden();
    await expect(dashboardPage.kpiDaAba('operacional')).toBeHidden();
    await compararTela('dashboard-gestao');
  });

  test('DSH-002 | Feliz — Trocar de aba atualiza os KPIs sem recarregar a página', async ({ dashboardPage }) => {
    await expect(dashboardPage.kpiDaAba('gestao')).toBeVisible();
    await dashboardPage.marcarJanela();

    const outras: AbaDoDashboard[] = ['financeiro', 'comercial', 'operacional'];
    for (const aba of outras) {
      await test.step(`Aba ${dashboard.abas[aba]}`, async () => {
        await dashboardPage.trocarPara(aba);
        await expect(dashboardPage.kpiDaAba(aba)).toBeVisible();
        expect(await dashboardPage.janelaContinuaAMesma()).toBe(true);
      });
    }
  });
});
