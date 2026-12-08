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
  private dados = {
    id: 'usr_qa_001',
    name: 'QA Automação',
    email: CONTA_SIMULADA.email,
    status: 'ACTIVE',
    two_factor_enabled: true,
  };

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

export const umaTarifa = (valor: number, tarifa: number) => ({
  amount: valor,
  fee: tarifa,
  total: valor + tarifa,
});

export const umPagamentoAceito = (id = 'inv_qa_001') => ({
  id,
  end_to_end_id: 'E00000000202612070000QA0000001',
});

export const umaInvoice = (status: StatusInvoice, id = 'inv_qa_001') => ({ id, status });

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
