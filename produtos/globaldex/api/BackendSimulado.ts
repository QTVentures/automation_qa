import type { ApiMock } from '../../../core/http/ApiMock';
import { API } from './endpoints';
import {
  desafioDoisFatores,
  tokensDeSessao,
  umBoletoValidado,
  umPagamentoAceito,
  umPagamentoDeBoleto,
  umRecebedor,
  umSaldo,
  umUsuario,
  umUsuarioPorArroba,
  umaInvoice,
  umaListaPaginada,
  umOnboardingConcluido,
  umaTarifa,
  type StatusDoPagamentoDeBoleto,
  type StatusInvoice,
} from '../data/massas';

type Usuario = ReturnType<ReturnType<typeof umUsuario>['build']>;
type Recebedor = ReturnType<ReturnType<typeof umRecebedor>['build']>;

/**
 * Cenários do back da GlobalDex em linguagem de negócio (Facade sobre o ApiMock).
 * A spec diz "conta com saldo de R$ 100" e não precisa saber quais endpoints
 * isso envolve.
 */
export class BackendSimulado {
  constructor(readonly api: ApiMock) {}

  /** Endpoints que toda tela chama ao abrir. */
  async aplicativoNoAr(): Promise<void> {
    await this.api.simular(API.configuracaoDoSistema, { corpo: {} });
    await this.api.simular(API.loginDisponivel, { corpo: { enabled: true } });
    await this.api.simular(API.recuperarSenhaDisponivel, { corpo: { enabled: true } });
  }

  /**
   * Conta logada e liberada para operar. Formatos conferidos no código do front:
   * /users/logged traz balance (em reais) e status ACTIVE; a conta só sai do
   * aviso "Conclua a abertura da sua conta" com /nominal/onboarding/status
   * em status ACTIVE.
   */
  async contaLogada({ usuario = umUsuario().build(), saldo = 100 }: { usuario?: Usuario; saldo?: number } = {}) {
    await this.api.simular(API.usuarioLogado, { corpo: { ...usuario, balance: saldo } });
    await this.api.simular(API.saldo, { corpo: umSaldo(saldo) });
    await this.api.simular(API.invoices, { corpo: umaListaPaginada() });
    await this.api.simular(API.limites, { corpo: {} });
    await this.api.simular(API.statusNominal, { corpo: umOnboardingConcluido() });
    await this.api.simular(API.atividadesDoNegocio, { corpo: [] });
  }

  // ---------- Login (F01) ----------

  async loginSemDoisFatores(): Promise<void> {
    await this.api.simular(API.login, { corpo: tokensDeSessao() });
  }

  /** O desafio de 2FA vem como 403 (nota do GDX-1098). */
  async loginComDoisFatores(codigos: Array<'certo' | 'errado'> = ['certo']): Promise<void> {
    await this.api.simular(API.login, [
      { status: 403, corpo: desafioDoisFatores() },
      ...codigos.map((codigo) =>
        codigo === 'certo'
          ? { corpo: tokensDeSessao() }
          : { status: 401, corpo: { code: 'INVALID_TWO_FACTOR_CODE' } },
      ),
    ]);
  }

  async loginComSenhaErrada(): Promise<void> {
    await this.api.simular(API.login, { status: 401, corpo: { code: 'INVALID_CREDENTIALS' } });
  }

  // ---------- PIX por chave (F07) ----------

  async recebedorEncontrado(recebedor: Recebedor = umRecebedor().build()): Promise<void> {
    await this.api.simular(API.contatosPix, { corpo: [] });
    await this.api.simular(API.consultaPix, { corpo: recebedor });
  }

  async recebedorInexistente(): Promise<void> {
    await this.api.simular(API.contatosPix, { corpo: [] });
    await this.api.simular(API.consultaPix, { status: 404, corpo: { code: 'KEY_NOT_FOUND' } });
  }

  async tarifaDe(valor: number, tarifa: number): Promise<void> {
    await this.api.simular(API.tarifaPix, { corpo: umaTarifa(valor, tarifa) });
  }

  async tarifaFalhaNaRede(): Promise<void> {
    await this.api.simular(API.tarifaPix, { status: 500, corpo: {} });
  }

  async tarifaRecusadaPorDados(): Promise<void> {
    await this.api.simular(API.tarifaPix, { status: 400, corpo: { code: 'INVALID_REQUEST' } });
  }

  async semPasskeys(): Promise<void> {
    await this.api.simular(API.passkeys, { corpo: [] });
  }

  /**
   * O /pix/pay aceita e a invoice passa pelos status informados, um por consulta.
   * `atrasoMs` segura a resposta do pay para a tela de processamento aparecer.
   */
  async pagamentoAceitoComStatus(statusEmOrdem: StatusInvoice[], atrasoMs = 0): Promise<void> {
    await this.api.simular(API.pagarPix, { corpo: umPagamentoAceito(), atrasoMs });
    await this.api.simular(
      API.statusInvoice,
      statusEmOrdem.map((status) => ({ corpo: umaInvoice(status) })),
    );
  }

  async pagamentoRecusadoPorCodigoErrado(): Promise<void> {
    await this.api.simular(API.pagarPix, { status: 401, corpo: { code: 'INVALID_TWO_FACTOR_CODE' } });
  }

  // ---------- PIX por @ (F10) ----------

  async arrobaEncontrado(arroba: string, nome?: string): Promise<void> {
    await this.api.simular(API.buscarArroba, { corpo: umUsuarioPorArroba(arroba, nome) });
  }

  async arrobaInexistente(): Promise<void> {
    await this.api.simular(API.buscarArroba, { status: 404, corpo: { code: 'NOT_FOUND' } });
  }

  /** O back recusa o @ na consulta (ex.: outro bolsão): NICKNAME_NOT_RESOLVABLE. */
  async arrobaNaoResolvivel(): Promise<void> {
    await this.api.simular(API.consultaPix, { status: 400, corpo: { code: 'NICKNAME_NOT_RESOLVABLE' } });
  }

  // ---------- Boleto (F12) ----------

  async boletoValido(linhaDigitavel: string, valor: number, tarifa = 0): Promise<void> {
    await this.api.simular(API.validarBoleto, { corpo: umBoletoValidado(linhaDigitavel, valor, tarifa) });
  }

  async boletoVencido(): Promise<void> {
    await this.api.simular(API.validarBoleto, { status: 422, corpo: { code: 'BANK_SLIP_EXPIRED' } });
  }

  async validacaoDoBoletoFalha(): Promise<void> {
    await this.api.simular(API.validarBoleto, { status: 500, corpo: {} });
  }

  async pagamentoDeBoletoCom(status: StatusDoPagamentoDeBoleto, atrasoMs = 0): Promise<void> {
    await this.api.simular(API.pagarBoleto, { corpo: umPagamentoDeBoleto(status), atrasoMs });
  }

  async pagamentoDeBoletoRecusado(codigo: string): Promise<void> {
    await this.api.simular(API.pagarBoleto, { status: 400, corpo: { code: codigo } });
  }

  async pagamentoDeBoletoComCodigoErrado(): Promise<void> {
    await this.api.simular(API.pagarBoleto, { status: 401, corpo: { code: 'INVALID_TWO_FACTOR_CODE' } });
  }
}
