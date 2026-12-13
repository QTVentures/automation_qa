import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';
import { TEXTOS } from '../textos';
import { campoPeloRotulo, rotuloObrigatorio, rotuloOpcional } from './componentes/localizadores';
import { abrirRota, clicarAte } from './componentes/navegacao';

const { conciliacao } = TEXTOS;

/** Conciliação bancária, etapa 1 "Importar extrato" (QTV-578, QTV-1779, QTV-2267). */
export class ConciliacaoPage {
  readonly titulo: Locator;
  readonly opcaoContaBancaria: Locator;
  readonly opcaoCartao: Locator;
  readonly campoEmpresa: Locator;
  readonly campoContaBancaria: Locator;
  readonly campoCartao: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByText(conciliacao.titulo, { exact: true });
    // Os cartões de opção são achados pelo subtítulo, que é único na tela.
    this.opcaoContaBancaria = page.getByText(conciliacao.descricaoContaBancaria);
    this.opcaoCartao = page.getByText(conciliacao.descricaoCartao);
    this.campoEmpresa = campoPeloRotulo(page, conciliacao.campoEmpresa);
    this.campoContaBancaria = campoPeloRotulo(page, conciliacao.campoContaBancaria);
    this.campoCartao = campoPeloRotulo(page, conciliacao.campoCartao);
  }

  async abrir(): Promise<void> {
    await abrirRota(this.page, ROTAS.conciliacao);
  }

  async escolherContaBancaria(): Promise<void> {
    await clicarAte(this.opcaoContaBancaria, this.campoContaBancaria);
  }

  /** Repete o clique se o app ainda não tiver trocado o formulário. */
  async escolherCartao(): Promise<void> {
    await clicarAte(this.opcaoCartao, this.campoCartao);
  }

  rotuloObrigatorio(texto: string): Locator {
    return rotuloObrigatorio(this.page, texto);
  }

  rotuloOpcional(texto: string): Locator {
    return rotuloOpcional(this.page, texto);
  }
}
