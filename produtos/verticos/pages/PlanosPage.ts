import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';
import { TEXTOS } from '../textos';
import { coresDe, type CoresDoElemento } from './componentes/cores';
import { abrirRota } from './componentes/navegacao';

const { planos } = TEXTOS;

/** Plataforma > Planos (QTV-1782). */
export class PlanosPage {
  readonly badgeNoGateway: Locator;
  readonly badgeDisponivel: Locator;

  constructor(private readonly page: Page) {
    this.badgeNoGateway = page.getByText(planos.badgeNoGateway, { exact: true }).first();
    this.badgeDisponivel = page.getByText(planos.badgeDisponivel, { exact: true }).first();
  }

  async abrir(): Promise<void> {
    await abrirRota(this.page, ROTAS.planos);
  }

  async coresDoBadge(badge: Locator): Promise<CoresDoElemento> {
    return coresDe(badge);
  }
}
