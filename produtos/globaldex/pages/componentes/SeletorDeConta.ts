import type { Locator, Page } from '@playwright/test';
import { TEXTOS } from '../../textos';

const { conta } = TEXTOS;

/** Folha "Escolha a conta" (F06): Conta Nominal × Conta Central, cada uma com o saldo. */
export class SeletorDeConta {
  readonly folha: Locator;
  readonly explicacao: Locator;
  readonly opcaoNominal: Locator;
  readonly opcaoCentral: Locator;
  readonly botaoContinuarComNominal: Locator;

  constructor(private readonly page: Page) {
    this.folha = page.getByRole('dialog').filter({ hasText: conta.tituloSeletor });
    this.explicacao = this.folha.getByText(conta.explicacaoSeletor);
    this.opcaoNominal = this.opcao(conta.nominal);
    this.opcaoCentral = this.opcao(conta.central);
    this.botaoContinuarComNominal = this.folha.getByRole('button', { name: conta.botaoContinuarComNominal });
  }

  /** A opção (rádio, item ou rótulo) com o nome da conta, sem confundir com o botão de continuar. */
  private opcao(nome: string): Locator {
    return this.folha
      .locator('[role="radio"], [role="option"], label, li, button')
      .filter({ hasText: nome })
      .filter({ hasNotText: conta.botaoContinuarComNominal })
      .first();
  }

  async fecharSemConfirmar(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }
}
