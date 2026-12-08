import type { Locator, Page } from '@playwright/test';
import { campoPorTexto } from '../../../../core/ui/campos';
import { linhaDoMovimento, linkDaLinha, valorEstaRiscado } from '../componentes/LinhaDeMovimento';
import { TEXTOS } from '../../textos';

const { extrato, rotas } = TEXTOS;

type Filtro = typeof extrato.filtroTodas | typeof extrato.filtroEntradas | typeof extrato.filtroSaidas;
type Periodo = typeof extrato.ultimos7Dias | typeof extrato.ultimos30Dias | typeof extrato.ultimos90Dias;

/** Extrato (/statement). */
export class ExtratoPage {
  readonly saldoDisponivel: Locator;
  readonly campoBusca: Locator;
  readonly botaoFiltrar: Locator;
  readonly botaoPeriodo: Locator;
  readonly botaoExportar: Locator;
  readonly grupoHoje: Locator;
  readonly grupoOntem: Locator;
  readonly carregandoMaisAntigas: Locator;
  readonly botaoAplicar: Locator;

  constructor(private readonly page: Page) {
    this.saldoDisponivel = page.getByText(extrato.saldoDisponivel);
    this.campoBusca = campoPorTexto(page, extrato.campoBusca);
    this.botaoFiltrar = page.getByRole('button', { name: extrato.botaoFiltrar });
    this.botaoPeriodo = page.getByRole('button', { name: extrato.botaoPeriodo });
    this.botaoExportar = page.getByRole('button', { name: extrato.botaoExportar });
    // O cabeçalho do dia pode vir como "Hoje 05 de dezembro" (GDX-1130).
    this.grupoHoje = page.getByText(new RegExp(`^${extrato.hoje}\\b`)).first();
    this.grupoOntem = page.getByText(new RegExp(`^${extrato.ontem}\\b`)).first();
    this.carregandoMaisAntigas = page.getByText(extrato.carregandoMaisAntigas);
    this.botaoAplicar = page.getByRole('button', { name: extrato.botaoAplicar, exact: true });
  }

  async abrir(): Promise<void> {
    await this.page.goto(rotas.extrato);
  }

  /** Chip "Todas", "Entradas" ou "Saídas". */
  filtro(nome: Filtro): Locator {
    return this.page.getByRole('button', { name: nome, exact: true }).or(this.page.getByRole('tab', { name: nome, exact: true })).first();
  }

  async filtrarPor(nome: Filtro): Promise<void> {
    await this.filtro(nome).click();
  }

  async escolherPeriodo(periodo: Periodo): Promise<void> {
    await this.botaoPeriodo.click();
    await this.page.getByText(periodo, { exact: true }).click();
    await this.botaoAplicar.click();
  }

  async buscar(texto: string): Promise<void> {
    await this.campoBusca.fill(texto);
  }

  /** Rola a lista até a linha (dispara o scroll infinito quando é a última). */
  async rolarAte(linha: Locator): Promise<void> {
    await linha.scrollIntoViewIfNeeded();
    await this.page.mouse.wheel(0, 2_000);
  }

  linha(contraparte: string): Locator {
    return linhaDoMovimento(this.page, contraparte);
  }

  linkDaLinha(linha: Locator): Locator {
    return linkDaLinha(linha);
  }

  valorRiscado(linha: Locator, valor: RegExp): Promise<boolean> {
    return valorEstaRiscado(linha, valor);
  }

  /** Posição vertical na página, para conferir em qual grupo de dia a linha caiu. */
  async posicaoVertical(elemento: Locator): Promise<number> {
    const caixa = await elemento.boundingBox();
    if (!caixa) throw new Error('Elemento sem posição na tela (oculto ou fora do DOM)');
    return caixa.y;
  }
}
