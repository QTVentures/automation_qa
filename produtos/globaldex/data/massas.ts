/**
 * Massas de dados (Builders) das respostas do back. Os valores padrão são
 * sempre um cenário válido; o teste muda só o que importa para ele.
 *
 * ATENÇÃO: os nomes dos campos seguem os cards F01/F07 do Linear. O formato
 * completo das respostas precisa ser conferido com os mocks do gdx-banking
 * (e2e/flows) ou com uma resposta real do stage antes de rodar no CI.
 */

export type StatusInvoice =
  | 'WAITING_WITHDRAW'
  | 'PAID'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED';

export const STATUS_DE_RECUSA: readonly StatusInvoice[] = ['FAILED', 'CANCELLED', 'EXPIRED'];

export const CONTA_SIMULADA = {
  email: 'qa.automacao@globaldex.test',
  senha: 'senha-de-teste',
  codigoDoisFatores: '123456',
} as const;

class UsuarioBuilder {
  private dados: {
    id: string;
    name: string;
    email: string;
    status: string;
    two_factor_enabled: boolean;
    central_account_enabled?: boolean;
  } = {
    id: 'usr_qa_001',
    name: 'QA Automação',
    email: CONTA_SIMULADA.email,
    status: 'ACTIVE',
    two_factor_enabled: true,
  };

  /** Cliente com Conta Central liberada, além da Nominal (pré-condição do F06). */
  comContaCentral(): this {
    this.dados.central_account_enabled = true;
    return this;
  }

  semDoisFatores(): this {
    this.dados.two_factor_enabled = false;
    return this;
  }

  comStatus(status: string): this {
    this.dados.status = status;
    return this;
  }

  build() {
    return { ...this.dados };
  }
}

class RecebedorBuilder {
  private dados: { name: string; document?: string; bank: string; key: string; keyType: string } = {
    name: 'Maria Recebedora',
    document: '***.456.789-**',
    bank: 'Banco de Teste S.A.',
    key: 'maria@exemplo.com',
    keyType: 'EMAIL',
  };
  private valor?: number;

  comChave(chave: string, tipo: string): this {
    this.dados.key = chave;
    this.dados.keyType = tipo;
    return this;
  }

  /** Valor que a consulta devolve (BR Code dinâmico). */
  comValor(reais: number): this {
    this.valor = reais;
    return this;
  }

  /** BR Code dinâmico costuma vir sem documento do recebedor (GDX-1096, item 2). */
  semDocumento(): this {
    delete this.dados.document;
    return this;
  }

  /**
   * Os cards citam os campos ora na raiz (F07), ora em `details` (F08:
   * `details.amount`, `details.document`). Até conferir com o back, a resposta
   * leva os dois.
   */
  build() {
    const detalhes = { ...this.dados, ...(this.valor !== undefined ? { amount: this.valor } : {}) };
    return { ...detalhes, details: detalhes };
  }
}

export const umUsuario = () => new UsuarioBuilder();
export const umRecebedor = () => new RecebedorBuilder();

/** GET /account/balance: o front lê { context, balance (em reais), provider }. */
export const umSaldo = (reais: number, contexto = 'CENTRAL') => ({ context: contexto, balance: reais, provider: 'MOCK' });

/** GET /nominal/onboarding/status: o front libera Pix e pagamentos com status ACTIVE (ou BLOCKED). */
export const umOnboardingConcluido = () => ({ status: 'ACTIVE' });

/** `GET /nominal/onboarding/status` (F06: ACTIVE libera a Nominal no seletor). */
export const umStatusNominal = (status: 'ACTIVE' | 'PENDING' = 'ACTIVE') => ({ status });

export const umaTarifa = (valor: number, tarifa: number) => ({
  amount: valor,
  fee: tarifa,
  total: valor + tarifa,
});

/**
 * Id de invoice no formato UUID: o "Pronto!" só espera o status quando o
 * /pix/pay devolve um UUID (GDX-1101, item 2). Sequencial para ser determinístico.
 */
let proximoId = 0;
export const umIdDeInvoice = () => `00000000-0000-4000-8000-${String(++proximoId).padStart(12, '0')}`;

export const ID_DA_INVOICE = '00000000-0000-4000-8000-0000000000aa';

export const umPagamentoAceito = (id = ID_DA_INVOICE) => ({
  id,
  end_to_end_id: 'E00000000202612070000QA0000001',
});

export const umaInvoice = (status: StatusInvoice, id = ID_DA_INVOICE) => ({ id, status });

/**
 * Lista paginada (GET /invoices?page=1&limit=10). O front lê
 * resposta.pagination.totalItems (achado pelo diagnóstico do CI no bundle:
 * QJ → bf.getInvoices({page:1, limit:10})). O nome da lista ainda não foi
 * confirmado: vai em data (citado nos cards) e em items.
 */
export const umaListaPaginada = <T>(itens: T[] = [], porPagina = 10) => ({
  data: itens,
  items: itens,
  pagination: {
    page: 1,
    limit: porPagina,
    totalItems: itens.length,
    totalPages: Math.max(1, Math.ceil(itens.length / porPagina)),
  },
});

export const umUsuarioPorArroba = (arroba: string, nome = 'Fulano de Tal') => ({ nickname: arroba, name: nome });

export type StatusDoPagamentoDeBoleto = 'PAID' | 'PENDING' | 'FAILED';

/** Códigos de recusa do /bank-slip/payment que levam à EST-03 (F12). */
export const RECUSAS_DE_BOLETO = [
  'BANK_SLIP_PAYMENT_FAILED',
  'BANK_SLIP_ALREADY_PAID',
  'BANK_SLIP_NOT_VALIDATED',
] as const;

/** Resposta do /bank-slip/verify (campos citados no F12: total, fee.amount, expiresDate). */
export const umBoletoValidado = (linhaDigitavel: string, valor: number, tarifa = 0) => ({
  barcode: linhaDigitavel,
  amount: valor,
  total: valor + tarifa,
  fee: { amount: tarifa },
  expiresDate: '2026-12-31',
  beneficiary: 'Empresa Beneficiária Ltda',
  bank: 'Banco de Teste S.A.',
  ourNumber: '12345678',
});

export const umPagamentoDeBoleto = (status: StatusDoPagamentoDeBoleto, id = 'bol_qa_001') => ({ id, status });

export const tokensDeSessao = () => ({ token: 'token-de-teste', refresh_token: 'refresh-de-teste' });

export const desafioDoisFatores = () => ({
  code: 'TWO_FACTOR_REQUIRED',
  intermediateToken: 'desafio-de-teste',
});

// ---------- Movimentos do extrato, da Home e do comprovante (F11, F17, F18, F20) ----------

/** Direção do movimento, como no filtro do extrato (`type=credit|debit`, F17). */
export type DirecaoDoMovimento = 'credit' | 'debit';
export type MeioDoMovimento = 'PIX' | 'INTERNAL_TRANSFER' | 'BANK_SLIP';
export type StatusDoMovimento =
  | StatusInvoice
  | 'CANCELED'
  | 'IGNORED'
  | 'PENDING'
  | 'REFUNDED'
  | 'REFUND_REQUESTED'
  | 'REFUND_IN';

/** Saídas que não saíram (`UNSENT_DEBIT_STATUSES`, F11). O rótulo de cada uma fica em TEXTOS.extrato. */
export const SAIDAS_NAO_ENVIADAS = ['FAILED', 'CANCELLED', 'CANCELED', 'EXPIRED', 'IGNORED'] as const satisfies readonly StatusDoMovimento[];

/**
 * Um movimento como o `GET /invoices` (linha) e o `GET /invoices/info/:id`
 * (comprovante) devolvem. Padrão: PIX enviado de R$ 7,00 com R$ 0,50 de tarifa,
 * pago, às 12:00 de 05/12/2026 em Brasília.
 *
 * ATENÇÃO: só `requested_amount`, `final_amount`, `created_at` e os status vêm
 * dos cards (F11, F17, F18). `type`, `method`, `amount`, `fee`,
 * `end_to_end_id` e `counterparty` precisam ser conferidos com o back.
 */
class MovimentoBuilder {
  private dados: {
    id: string;
    type: DirecaoDoMovimento;
    method: MeioDoMovimento;
    status: StatusDoMovimento;
    amount: number | null;
    requested_amount: number | null;
    final_amount: number | null;
    fee: number | null;
    created_at: string;
    end_to_end_id: string;
    counterparty: { name: string; institution: string; document: string };
  } = {
    id: umIdDeInvoice(),
    type: 'debit',
    method: 'PIX',
    status: 'PAID',
    amount: 7,
    requested_amount: 7,
    final_amount: 7.5,
    fee: 0.5,
    created_at: '2026-12-05T15:00:00.000Z',
    end_to_end_id: 'E00000000202612050000QA0000001',
    counterparty: { name: 'Maria Recebedora', institution: 'Banco de Teste S.A.', document: '***.456.789-**' },
  };

  /** Saída: o cliente pediu `valor` e foi debitado `valor + tarifa`. */
  enviado(valor: number, tarifa = 0): this {
    Object.assign(this.dados, { type: 'debit', amount: valor, requested_amount: valor, fee: tarifa, final_amount: valor + tarifa });
    return this;
  }

  /** Entrada: o pagador mandou `bruto`; o cliente recebeu `liquido` depois das tarifas. */
  recebido(bruto: number, liquido = bruto): this {
    Object.assign(this.dados, { type: 'credit', amount: bruto, requested_amount: bruto, final_amount: liquido, fee: bruto - liquido });
    return this;
  }

  comStatus(status: StatusDoMovimento): this {
    this.dados.status = status;
    return this;
  }

  pelo(meio: MeioDoMovimento): this {
    this.dados.method = meio;
    return this;
  }

  comId(id: string): this {
    this.dados.id = id;
    return this;
  }

  /** Data e hora em ISO (UTC), como o back devolve em `created_at`. */
  em(iso: string): this {
    this.dados.created_at = iso;
    return this;
  }

  com(contraparte: string, instituicao = this.dados.counterparty.institution): this {
    this.dados.counterparty = { ...this.dados.counterparty, name: contraparte, institution: instituicao };
    return this;
  }

  comEndToEnd(e2e: string): this {
    this.dados.end_to_end_id = e2e;
    return this;
  }

  /** Valores "tortos" que o front deve mostrar como "R$ —" (X10). */
  comValoresInvalidos(): this {
    Object.assign(this.dados, { amount: null, requested_amount: null, final_amount: null, fee: null });
    return this;
  }

  build() {
    return { ...this.dados, counterparty: { ...this.dados.counterparty } };
  }
}

export const umMovimento = () => new MovimentoBuilder();
export type Movimento = ReturnType<MovimentoBuilder['build']>;

/**
 * Resposta do `GET /invoices`: movimentos agrupados por dia.
 * O agrupamento reproduz o back de hoje, que usa a data UTC de `created_at`
 * (GDX-1130: `created_at.split('T')[0]`). Nomes `data`, `date`,
 * `transactions`, `page` e `totalPages` a conferir com o back.
 */
export function umExtrato(movimentos: Movimento[], { pagina = 1, totalDePaginas = 1 } = {}) {
  const grupos = new Map<string, Movimento[]>();
  for (const movimento of movimentos) {
    const dia = movimento.created_at.split('T')[0];
    grupos.set(dia, [...(grupos.get(dia) ?? []), movimento]);
  }
  return {
    data: [...grupos].map(([date, transactions]) => ({ date, transactions })),
    page: pagina,
    totalPages: totalDePaginas,
    // Sem pagination.totalItems o front quebra e a tela fica em branco (achado do PR #5).
    pagination: { page: pagina, limit: 10, totalItems: movimentos.length, totalPages: totalDePaginas },
  };
}

// ---------- Cobrança PIX (F14) ----------

/** PNG de 1×1 px: a tela só precisa de uma imagem para o QR. */
const QR_DE_TESTE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

/** Resposta do `POST /invoices` (campos citados no F14: `qr_code_text`, `qr_code_image`). */
export const umaCobrancaGerada = (valor: number, codigo: string, id = umIdDeInvoice()) => ({
  id,
  amount: valor,
  qr_code_text: codigo,
  qr_code_image: QR_DE_TESTE,
});

// ---------- Devolução (estorno) de PIX recebido (F20) ----------

/** Resposta de sucesso do `POST /pix/refund/:invoiceId` (formato a conferir com o back). */
export const umEstornoSolicitado = (idDaInvoice: string) => ({ id: umIdDeInvoice(), invoice_id: idDaInvoice, status: 'REFUND_REQUESTED' });

/**
 * Recusas do estorno e a resposta de cada uma. O card só fixa o 409 do estorno
 * repetido; status e `code` dos outros casos precisam ser conferidos com o back.
 */
export const RECUSAS_DE_ESTORNO = {
  codigoErrado: { status: 401, code: 'INVALID_TWO_FACTOR_CODE' },
  saldoInsuficiente: { status: 422, code: 'INSUFFICIENT_BALANCE' },
  bancoRecusou: { status: 502, code: 'BANK_REJECTED' },
  muitasTentativas: { status: 429, code: 'TOO_MANY_REQUESTS' },
  jaRegistrado: { status: 409, code: 'REFUND_ALREADY_CREATED' },
} as const;
export type RecusaDeEstorno = keyof typeof RECUSAS_DE_ESTORNO;

// ---------- Encerramento de conta (F26) ----------

/** Situação da chave de saque do encerramento (F26). */
export type StatusDaChaveDeEncerramento = 'PENDING_REVIEW' | 'APPROVED';

/**
 * `GET /account-closure/me`: pedido aberto, com `total_balance` em reais (Central +
 * Nominal) e `status`. O valor de `status` sem chave informada ('OPEN') é suposição.
 */
export const umPedidoDeEncerramento = (saldoTotal: number, status: 'OPEN' | StatusDaChaveDeEncerramento = 'OPEN') => ({
  total_balance: saldoTotal,
  status,
});

export const umaChaveDeEncerramento = (status: StatusDaChaveDeEncerramento) => ({ status });

/** Chave PIX de mesma titularidade, em outro banco, para receber o saldo. */
export const CHAVE_PARA_O_SALDO = { key: 'qa.encerramento@exemplo.com', keyType: 'EMAIL' } as const;
