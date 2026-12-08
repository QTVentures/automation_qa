import type { Locator, Page } from '@playwright/test';
import { FolhaDeConfirmacao } from './componentes/FolhaDeConfirmacao';
import { TEXTOS } from '../textos';

const { pix } = TEXTOS;

/**
 * Base das telas "Revisar dados" (PIX por chave, Copia e Cola, @ e boleto):
 * botão de confirmar, folha do código 2FA e os bloqueios comuns
 * (sem 2FA e fundos insuficientes).
 */
export class RevisaoPage {
  readonly titulo: Locator;
  readonly botaoConfirmarTransferencia: Locator;
  readonly confirmacao: FolhaDeConfirmacao;

  readonly avisoAtiveDoisFatores: Locator;
  readonly botaoAtivarVerificacao: Locator;
  readonly avisoFundosInsuficientes: Locator;
  readonly botaoAdicionarDinheiro: Locator;

  constructor(protected readonly page: Page) {
    this.titulo = page.getByText(pix.tituloRevisao, { exact: true });
    // F07 escreve "transferir" e F08/F12 "Transferir": nome sem diferenciar maiúsculas.
    this.botaoConfirmarTransferencia = page.getByRole('button', { name: new RegExp(pix.botaoConfirmarTransferencia, 'i') });
    this.confirmacao = new FolhaDeConfirmacao(page);

    this.avisoAtiveDoisFatores = page.getByText(pix.ativeDoisFatores);
    this.botaoAtivarVerificacao = page.getByRole('button', { name: pix.botaoAtivarVerificacao });
    this.avisoFundosInsuficientes = page.getByText(pix.fundosInsuficientes, { exact: true });
    this.botaoAdicionarDinheiro = page.getByRole('button', { name: pix.botaoAdicionarDinheiro });
  }

  /** Atalhos da folha de confirmação, usados direto nas specs. */
  get campoCodigo(): Locator {
    return this.confirmacao.campoCodigo;
  }

  get botaoConfirmarPagamento(): Locator {
    return this.confirmacao.botaoConfirmarPagamento;
  }

  async confirmarComCodigo(codigo: string): Promise<void> {
    await this.botaoConfirmarTransferencia.click();
    await this.confirmacao.confirmarCom(codigo);
  }
}
