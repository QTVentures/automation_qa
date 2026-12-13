import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';
import { TEXTOS } from '../textos';
import { abaPeloNome } from './componentes/localizadores';
import { abrirRota } from './componentes/navegacao';

const { dashboard } = TEXTOS;

export type AbaDoDashboard = keyof typeof dashboard.abas;

/** Dashboard unificado (QTV-1787): abas Gestão, Financeiro, Comercial e Operacional. */
export class DashboardPage {
  readonly titulo: Locator;
  readonly seletorDeMoeda: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByRole('heading', { name: dashboard.titulo, exact: true }).first();
    // No app é um combobox (1ª execução, 13/12); o botão fica como alternativa.
    this.seletorDeMoeda = page
      .getByRole('combobox')
      .filter({ hasText: dashboard.moedaPadrao })
      .or(page.getByRole('button', { name: new RegExp(dashboard.moedaPadrao) }))
      .first();
  }

  async abrir(): Promise<void> {
    await abrirRota(this.page, ROTAS.dashboard);
  }

  aba(aba: AbaDoDashboard): Locator {
    return abaPeloNome(this.page, dashboard.abas[aba]);
  }

  async trocarPara(aba: AbaDoDashboard): Promise<void> {
    await this.aba(aba).click();
  }

  /** Título de KPI, sem diferenciar maiúsculas (o print mostra "Contas a receber", a spec "Contas a Receber"). */
  kpi(titulo: string): Locator {
    return this.page.getByText(new RegExp(`^${titulo}`, 'i')).first();
  }

  kpiDaAba(aba: AbaDoDashboard): Locator {
    return this.kpi(dashboard.kpiDaAba[aba]);
  }

  /** Texto do filtro de período (ex.: "01 set 2026 - 30 set 2026"). */
  periodo(texto: string): Locator {
    return this.page.getByText(texto).first();
  }

  /** Marca a janela atual; se a página recarregar, a marca some. */
  async marcarJanela(): Promise<void> {
    await this.page.evaluate(() => {
      (window as unknown as { __semRecarga?: boolean }).__semRecarga = true;
    });
  }

  async janelaContinuaAMesma(): Promise<boolean> {
    return this.page.evaluate(() => (window as unknown as { __semRecarga?: boolean }).__semRecarga === true);
  }
}
