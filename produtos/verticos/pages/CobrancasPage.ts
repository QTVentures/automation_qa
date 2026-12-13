import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';
import { TEXTOS } from '../textos';
import { abaPeloNome } from './componentes/localizadores';
import { abrirRota } from './componentes/navegacao';

const { cobrancas } = TEXTOS;

/** Gestão de cobranças (QTV-1218, QTV-1821). */
export class CobrancasPage {
  readonly abaPorCliente: Locator;
  readonly abaTodas: Locator;

  constructor(private readonly page: Page) {
    this.abaPorCliente = abaPeloNome(page, new RegExp(cobrancas.abaPorCliente, 'i'));
    this.abaTodas = abaPeloNome(page, new RegExp(cobrancas.abaTodas, 'i'));
  }

  /** Abre o módulo sem parâmetro de aba, como quem chega pelo menu. */
  async abrir(): Promise<void> {
    await abrirRota(this.page, ROTAS.cobrancas);
  }
}
