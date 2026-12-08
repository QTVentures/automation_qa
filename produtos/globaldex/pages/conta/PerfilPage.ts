import type { Locator, Page } from '@playwright/test';
import { SeletorDeConta } from '../componentes/SeletorDeConta';
import { TEXTOS } from '../../textos';

const { conta, rotas } = TEXTOS;

/** Perfil (/profile): card "CONTA ATIVA" com o botão "Trocar" (F06). */
export class PerfilPage {
  readonly cardContaAtiva: Locator;
  readonly botaoTrocar: Locator;
  readonly seletor: SeletorDeConta;
  readonly avisoUsandoNominal: Locator;

  constructor(private readonly page: Page) {
    this.cardContaAtiva = page.locator('section, article, li, div').filter({ hasText: conta.contaAtiva }).filter({
      has: page.getByRole('button', { name: conta.botaoTrocar }),
    }).last();
    this.botaoTrocar = page.getByRole('button', { name: conta.botaoTrocar, exact: true });
    this.seletor = new SeletorDeConta(page);
    this.avisoUsandoNominal = page.getByText(conta.usandoNominal);
  }

  async abrir(): Promise<void> {
    await this.page.goto(rotas.perfil);
  }

  async abrirSeletor(): Promise<void> {
    await this.botaoTrocar.click();
  }

  async trocarParaNominal(): Promise<void> {
    await this.abrir();
    await this.abrirSeletor();
    await this.seletor.opcaoNominal.click();
    await this.seletor.botaoContinuarComNominal.click();
  }
}
