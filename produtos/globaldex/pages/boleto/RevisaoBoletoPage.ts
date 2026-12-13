import type { Locator, Page } from '@playwright/test';
import { RevisaoPage } from '../RevisaoPage';
import { TEXTOS } from '../../textos';

const { boleto } = TEXTOS;

/** "Revisar dados" do boleto (/pay/boleto/review), com EST-03 e falha de validação. */
export class RevisaoBoletoPage extends RevisaoPage {
  readonly dadosDoBoleto: Locator;
  readonly beneficiario: Locator;

  readonly avisoNaoConseguimosLer: Locator;
  readonly botaoDigitarNovamente: Locator;
  readonly avisoFalhaNaValidacao: Locator;
  readonly botaoTentarDeNovo: Locator;

  constructor(page: Page) {
    super(page);
    this.dadosDoBoleto = page.getByText(boleto.dadosDoBoleto).first();
    this.beneficiario = page.getByText(boleto.beneficiario);

    this.avisoNaoConseguimosLer = page.getByText(boleto.naoConseguimosLer);
    this.botaoDigitarNovamente = page.getByRole('button', { name: boleto.botaoDigitarNovamente });
    this.avisoFalhaNaValidacao = page.getByText(boleto.falhaNaValidacao);
    this.botaoTentarDeNovo = page.getByRole('button', { name: boleto.botaoTentarDeNovo });
  }
}
