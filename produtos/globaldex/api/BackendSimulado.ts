import type { ApiMock } from '../../../core/http/ApiMock';
import { API, CABECALHO_DA_CONTA, CONTEXTO_DA_CONTA } from './endpoints';
import {
  desafioDoisFatores,
  tokensDeSessao,
  umBoletoValidado,
  umPagamentoAceito,
  umPagamentoDeBoleto,
  umRecebedor,
  umSaldo,
  umStatusNominal,
  umUsuario,
  umUsuarioPorArroba,
  umaInvoice,
  umOnboardingConcluido,
  umaTarifa,
  umaCobrancaGerada,
  umEstornoSolicitado,
  umPedidoDeEncerramento,
  umaChaveDeEncerramento,
  type StatusDaChaveDeEncerramento,
  RECUSAS_DE_ESTORNO,
  type RecusaDeEstorno,
  umExtrato,
  type Movimento,
  type StatusDoPagamentoDeBoleto,
  type StatusInvoice,
} from '../data/massas';

type Usuario = ReturnType<ReturnType<typeof umUsuario>['build']>;
type Recebedor = ReturnType<ReturnType<typeof umRecebedor>['build']>;

export interface OpcoesDaConta {
  usuario?: Usuario;
  saldo?: number;
  /** Movimentos do extrato e da atividade recente da Home. */
  movimentos?: Movimento[];
  /** Cliente com Central e Nominal: saldo e extrato respondem pelo cabeçalho da conta (F06). */
  contas?: ContasCentralENominal;
}

export interface ContasCentralENominal {
  central: { saldo: number; movimentos?: Movimento[] };
  nominal: {
    saldo: number;
    movimentos?: Movimento[];
    /** 'inativa': onboarding não ACTIVE; 'recusada': o provedor recusa o /account/balance. */
    situacao?: 'ativa' | 'inativa' | 'recusada';
    /** Segura o saldo da Nominal para ver o seletor "carregando". */
    atrasoDoSaldoMs?: number;
  };
}

/** Id da invoice no fim da URL (`/invoices/info/:id`, `/pix/refund/:invoiceId`). */
export const idNaUrl = (url: string) => new URL(url).pathname.split('/').at(-1)!;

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
   * em status ACTIVE. /invoices (extrato) precisa de pagination.totalItems.
   */
  async contaLogada({ usuario, saldo = 100, movimentos = [], contas }: OpcoesDaConta = {}) {
    const conta = usuario ?? (contas ? umUsuario().comContaCentral().build() : umUsuario().build());
    await this.api.simular(API.usuarioLogado, { corpo: { ...conta, balance: saldo } });
    await this.api.simular(API.saldo, { corpo: umSaldo(saldo) });
    await this.extratoCom(movimentos);
    await this.api.simular(API.limites, { corpo: {} });
    await this.api.simular(API.statusNominal, { corpo: umOnboardingConcluido() });
    await this.api.simular(API.atividadesDoNegocio, { corpo: [] });
    if (contas) await this.contasCentralENominal(contas);
  }

  // ---------- Conta Central × Nominal (F06) ----------

  /**
   * Saldo e extrato respondem pela conta do cabeçalho `x-account-context`
   * (sem cabeçalho = Central). A Nominal recusada devolve 502 no saldo
   * (código a conferir com o back).
   */
  async contasCentralENominal({ central, nominal }: ContasCentralENominal): Promise<void> {
    const ehNominal = (cabecalhos: Readonly<Record<string, string>>) =>
      cabecalhos[CABECALHO_DA_CONTA] === CONTEXTO_DA_CONTA.nominal;
    const situacao = nominal.situacao ?? 'ativa';

    await this.api.simular(API.statusNominal, { corpo: umStatusNominal(situacao === 'inativa' ? 'PENDING' : 'ACTIVE') });
    await this.api.simular(API.saldo, ({ cabecalhos }) => {
      if (!ehNominal(cabecalhos)) return { corpo: umSaldo(central.saldo) };
      if (situacao === 'recusada') return { status: 502, corpo: { code: 'PROVIDER_ERROR' } };
      return { corpo: umSaldo(nominal.saldo), atrasoMs: nominal.atrasoDoSaldoMs };
    });
    await this.api.simular(API.invoices, ({ cabecalhos }) => ({
      corpo: umExtrato((ehNominal(cabecalhos) ? nominal.movimentos : central.movimentos) ?? []),
    }));
  }

  // ---------- Extrato, Home e comprovante (F11, F17, F18) ----------

  /** `GET /invoices` (extrato e atividade recente da Home) devolve estes movimentos. */
  async extratoCom(movimentos: Movimento[]): Promise<void> {
    await this.api.simular(API.invoices, { corpo: umExtrato(movimentos) });
  }

  /**
   * `GET /invoices` que responde aos parâmetros do extrato (F17): `type`
   * (credit|debit), `search` (nome da contraparte ou e2e) e `page`, com
   * `porPagina` movimentos por página.
   */
  async extratoComFiltros(movimentos: Movimento[], { porPagina = 20, atrasoDasPaginasMs = 0 } = {}): Promise<void> {
    await this.api.simular(API.invoices, ({ url }) => {
      const parametros = new URL(url).searchParams;
      const tipo = parametros.get('type');
      const busca = parametros.get('search')?.toLowerCase();
      const pagina = Number(parametros.get('page') ?? '1');
      const filtrados = movimentos
        .filter((m) => !tipo || m.type === tipo)
        .filter((m) => !busca || m.counterparty.name.toLowerCase().includes(busca) || m.end_to_end_id.toLowerCase().includes(busca));
      const totalDePaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
      return {
        corpo: umExtrato(filtrados.slice((pagina - 1) * porPagina, pagina * porPagina), { pagina, totalDePaginas }),
        atrasoMs: pagina > 1 ? atrasoDasPaginasMs : 0,
      };
    });
  }

  /** `GET /invoices/info/:id` devolve o movimento do id pedido (404 para id desconhecido). */
  async comprovantesDe(movimentos: Movimento[]): Promise<void> {
    await this.api.simular(API.statusInvoice, ({ url }) => {
      const movimento = movimentos.find((m) => m.id === idNaUrl(url));
      return movimento ? { corpo: movimento } : { status: 404, corpo: { code: 'NOT_FOUND' } };
    });
  }

  // ---------- Receber: cobrança PIX (F14) ----------

  /** `atrasoMs` segura a resposta para a tela "Gerando sua cobrança" aparecer. */
  async cobrancaGerada(valor: number, codigo: string, atrasoMs = 0): Promise<void> {
    await this.api.simular(API.gerarCobranca, { corpo: umaCobrancaGerada(valor, codigo), atrasoMs });
  }

  async geracaoDaCobrancaFalha(): Promise<void> {
    await this.api.simular(API.gerarCobranca, { status: 500, corpo: {} });
  }

  // ---------- Devolução (estorno) de PIX recebido (F20) ----------

  async estornoAceito(): Promise<void> {
    await this.api.simular(API.estornarPix, ({ url }) => ({ corpo: umEstornoSolicitado(idNaUrl(url)) }));
  }

  async estornoRecusado(motivo: RecusaDeEstorno): Promise<void> {
    const { status, code } = RECUSAS_DE_ESTORNO[motivo];
    await this.api.simular(API.estornarPix, { status, corpo: { code } });
  }

  // ---------- Encerramento de conta (F26) ----------

  /** Pedido de encerramento já aberto no back (pré-condição que o roteiro não diz). */
  async pedidoDeEncerramentoAberto(saldoTotal: number, status: 'OPEN' | StatusDaChaveDeEncerramento = 'OPEN'): Promise<void> {
    await this.api.simular(API.pedidoDeEncerramento, { corpo: umPedidoDeEncerramento(saldoTotal, status) });
  }

  /** A chave informada é de mesma titularidade (APPROVED) ou vai para análise (PENDING_REVIEW). */
  async chaveDoEncerramento(status: StatusDaChaveDeEncerramento): Promise<void> {
    await this.api.simular(API.chaveDoEncerramento, { corpo: umaChaveDeEncerramento(status) });
  }

  async chaveDoEncerramentoFalha(): Promise<void> {
    await this.api.simular(API.chaveDoEncerramento, { status: 500, corpo: {} });
  }

  async saqueDoEncerramentoAceito(): Promise<void> {
    await this.api.simular(API.saqueDoEncerramento, { corpo: {} });
  }

  async saqueDoEncerramentoComCodigoErrado(): Promise<void> {
    await this.api.simular(API.saqueDoEncerramento, { status: 401, corpo: { code: 'INVALID_TWO_FACTOR_CODE' } });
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

  /** O /pix/pay aceita mas não devolve o id da invoice (GDX-1101, item 2). */
  async pagamentoAceitoSemId(): Promise<void> {
    const { id: _semId, ...pagamento } = umPagamentoAceito();
    await this.api.simular(API.pagarPix, { corpo: pagamento });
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
