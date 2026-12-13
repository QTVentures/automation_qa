import type { Locator, Page } from '@playwright/test';
import { TEXTOS } from '../../textos';
import { abaPeloNome, campoPeloRotulo, rotuloObrigatorio, rotuloOpcional } from './localizadores';

const { lancamento } = TEXTOS;

/**
 * Gaveta lateral de criação de lançamento, comum a Entradas e Saídas
 * (abas Informações, Condição de Recebimento/Pagamento, Observações, Anexos
 * e botões Cancelar / Voltar / Próximo). Prints do QTV-2249 e do QTV-2347.
 */
export class GavetaDeLancamento {
  readonly abaInformacoes: Locator;
  readonly botaoProximo: Locator;
  readonly botaoCancelar: Locator;

  constructor(private readonly page: Page) {
    this.abaInformacoes = abaPeloNome(page, lancamento.abaInformacoes);
    this.botaoProximo = page.getByRole('button', { name: lancamento.botaoProximo, exact: true });
    this.botaoCancelar = page.getByRole('button', { name: lancamento.botaoCancelar, exact: true });
  }

  aba(nome: string): Locator {
    return abaPeloNome(this.page, nome);
  }

  campo(rotulo: string): Locator {
    return campoPeloRotulo(this.page, rotulo);
  }

  rotuloObrigatorio(texto: string): Locator {
    return rotuloObrigatorio(this.page, texto);
  }

  rotuloOpcional(texto: string): Locator {
    return rotuloOpcional(this.page, texto);
  }

  /** Tenta avançar de etapa. Com os obrigatórios vazios, nada é gravado. */
  async avancar(): Promise<void> {
    await this.botaoProximo.click();
  }

  /** Fecha a gaveta sem salvar. */
  async cancelar(): Promise<void> {
    await this.botaoCancelar.click();
  }
}
