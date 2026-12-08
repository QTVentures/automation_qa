import type { Locator, Page } from '@playwright/test';
import { TEXTOS } from '../../textos';

const { encerramento, rotas } = TEXTOS;

/**
 * Encerramento de conta (F26): motivo (/profile/close-account) → saldo
 * (/balance) → confirmação, chave e código (/confirm) → "Conta encerrada" (/closed).
 */
export class EncerramentoPage {
  readonly pergunta: Locator;
  readonly botaoContinuar: Locator;

  readonly voceAindaTemSaldo: Locator;
  readonly botaoTransferirSaldo: Locator;
  readonly botaoVoltar: Locator;
  readonly botaoEncerrarMesmoComSaldo: Locator;

  readonly tituloEncerrarConta: Locator;
  readonly naoPodeSerDesfeita: Locator;
  readonly botaoSimEncerrar: Locator;
  readonly botaoNaoManter: Locator;

  /** O roteiro não traz rótulo dos campos de chave e de código: é o campo da etapa. */
  readonly campoDaEtapa: Locator;
  readonly botaoConfirmarCodigo: Locator;
  readonly contaEncerrada: Locator;
  readonly botaoSair: Locator;

  constructor(private readonly page: Page) {
    this.pergunta = page.getByText(encerramento.pergunta);
    this.botaoContinuar = page.getByRole('button', { name: encerramento.botaoContinuar, exact: true });

    this.voceAindaTemSaldo = page.getByText(encerramento.voceAindaTemSaldo);
    this.botaoTransferirSaldo = page.getByRole('button', { name: encerramento.botaoTransferirSaldo });
    // A seta de voltar do cabeçalho também se chama "Voltar" (GDX-1131): o botão do aviso é o último.
    this.botaoVoltar = page.getByRole('button', { name: encerramento.botaoVoltar, exact: true }).last();
    this.botaoEncerrarMesmoComSaldo = page.getByRole('button', { name: encerramento.botaoEncerrarMesmoComSaldo });

    this.tituloEncerrarConta = page.getByText(encerramento.tituloEncerrarConta, { exact: true });
    this.naoPodeSerDesfeita = page.getByText(encerramento.naoPodeSerDesfeita);
    this.botaoSimEncerrar = page.getByRole('button', { name: encerramento.botaoSimEncerrar });
    this.botaoNaoManter = page.getByRole('button', { name: encerramento.botaoNaoManter });

    this.campoDaEtapa = page.getByRole('textbox').first();
    this.botaoConfirmarCodigo = page.getByRole('button', { name: new RegExp(encerramento.botaoConfirmarCodigo, 'i') }).first();
    this.contaEncerrada = page.getByText(encerramento.contaEncerrada, { exact: true });
    this.botaoSair = page.getByRole('button', { name: encerramento.botaoSair, exact: true });
  }

  async abrir(): Promise<void> {
    await this.page.goto(rotas.encerramento);
  }

  motivo(texto: string): Locator {
    return this.page.getByText(texto, { exact: true });
  }

  /** Aviso "Transfira os R$ … da sua conta antes de encerrá-la." */
  avisoDeSaldo(valorEmReais: RegExp): Locator {
    const depois = encerramento.avisoDeSaldoDepois.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.page.getByText(new RegExp(`${encerramento.avisoDeSaldoAntes}\\s${valorEmReais.source}\\s${depois}`));
  }

  async escolherMotivoEContinuar(texto: string = TEXTOS.encerramento.motivos[0]): Promise<void> {
    await this.motivo(texto).click();
    await this.botaoContinuar.click();
  }

  /** O roteiro não diz o botão de enviar a chave: envia com Enter. */
  async informarChave(chave: string): Promise<void> {
    await this.campoDaEtapa.fill(chave);
    await this.campoDaEtapa.press('Enter');
  }

  async confirmarComCodigo(codigo: string): Promise<void> {
    await this.campoDaEtapa.fill(codigo);
    await this.botaoConfirmarCodigo.click();
  }

  /** Tudo o que o navegador guarda (localStorage, sessionStorage, cookies), para conferir a limpeza dos tokens. */
  armazenamentoDoNavegador(): Promise<string> {
    return this.page.evaluate(
      () => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie,
    );
  }
}
