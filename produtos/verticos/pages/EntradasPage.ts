import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';
import { TEXTOS } from '../textos';
import { GavetaDeLancamento } from './componentes/GavetaDeLancamento';
import { abrirRota, clicarAte } from './componentes/navegacao';

/** Financeiro > Entradas (/cadastro-receita). */
export class EntradasPage {
  readonly botaoCriar: Locator;
  readonly gaveta: GavetaDeLancamento;

  constructor(private readonly page: Page) {
    this.botaoCriar = page.getByRole('button', { name: TEXTOS.entradas.botaoCriar });
    this.gaveta = new GavetaDeLancamento(page);
  }

  async abrir(): Promise<void> {
    await abrirRota(this.page, ROTAS.entradas);
  }

  /** Abre a gaveta de criação; repete o clique se o app ainda não tiver respondido. */
  async abrirCriacao(): Promise<void> {
    await clicarAte(this.botaoCriar, this.gaveta.abaInformacoes.or(this.page.getByRole('dialog')).first());
  }
}
