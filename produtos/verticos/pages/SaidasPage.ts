import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';
import { TEXTOS } from '../textos';
import { GavetaDeLancamento } from './componentes/GavetaDeLancamento';
import { togglePeloNome } from './componentes/localizadores';

const { saidas, rateio } = TEXTOS;

/** Financeiro > Saídas (/cadastro-despesa), com o rateio inline (QTV-1858). */
export class SaidasPage {
  readonly botaoCriar: Locator;
  readonly gaveta: GavetaDeLancamento;
  readonly toggleRateio: Locator;
  readonly botaoNovoPerfil: Locator;
  readonly modalDePerfil: Locator;
  readonly botaoSalvarPerfil: Locator;

  constructor(private readonly page: Page) {
    this.botaoCriar = page.getByRole('button', { name: saidas.botaoCriar });
    this.gaveta = new GavetaDeLancamento(page);
    this.toggleRateio = togglePeloNome(page, saidas.toggleRateio);
    this.botaoNovoPerfil = page.getByRole('button', { name: rateio.botaoNovoPerfil });
    this.modalDePerfil = page.getByRole('dialog').filter({ has: page.getByRole('button', { name: rateio.botaoSalvarPerfil }) });
    this.botaoSalvarPerfil = this.modalDePerfil.getByRole('button', { name: rateio.botaoSalvarPerfil });
  }

  async abrir(): Promise<void> {
    await this.page.goto(ROTAS.saidas);
  }

  async abrirCriacao(): Promise<void> {
    await this.botaoCriar.click();
  }

  async habilitarRateio(): Promise<void> {
    await this.toggleRateio.click();
  }

  async abrirNovoPerfil(): Promise<void> {
    await this.botaoNovoPerfil.click();
  }

  /** Fecha o modal de perfil sem salvar. */
  async fecharModalDePerfil(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }
}
