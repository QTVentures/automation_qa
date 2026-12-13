import type { Endpoint } from '../../../core/http/ApiMock';

/** Cabeçalho que diz em qual conta (Central ou Nominal) a request vale (F06). */
export const CABECALHO_DA_CONTA = 'x-account-context';
export const CONTEXTO_DA_CONTA = { central: 'wallet', nominal: 'nominal' } as const;

/** Endpoints do back da GlobalDex usados pelos fluxos automatizados. */
export const API = {
  configuracaoDoSistema: { metodo: 'GET', caminho: '/system-settings/current' },
  loginDisponivel: { metodo: 'GET', caminho: '/feature-availability/login' },
  recuperarSenhaDisponivel: { metodo: 'GET', caminho: '/feature-availability/forgot-password' },
  login: { metodo: 'POST', caminho: '/auth/login' },

  usuarioLogado: { metodo: 'GET', caminho: '/users/logged' },
  saldo: { metodo: 'GET', caminho: '/account/balance' },
  invoices: { metodo: 'GET', caminho: '/invoices' },
  gerarCobranca: { metodo: 'POST', caminho: '/invoices' },
  limites: { metodo: 'GET', caminho: '/invoices/my-limits' },
  statusNominal: { metodo: 'GET', caminho: '/nominal/onboarding/status' },
  // Não está nos roteiros: achado na 1ª execução no CI (chamado depois do login).
  atividadesDoNegocio: { metodo: 'GET', caminho: '/nominal/onboarding/business-activities' },

  contatosPix: { metodo: 'GET', caminho: '/pix-contact/me' },
  consultaPix: { metodo: 'POST', caminho: '/pix/preview' },
  tarifaPix: { metodo: 'POST', caminho: '/pix/fee-quote' },
  passkeys: { metodo: 'GET', caminho: '/webauthn/passkeys' },
  pagarPix: { metodo: 'POST', caminho: '/pix/pay' },
  statusInvoice: { metodo: 'GET', caminho: '/invoices/info/:id' },

  estornarPix: { metodo: 'POST', caminho: '/pix/refund/:invoiceId' },

  pedidoDeEncerramento: { metodo: 'GET', caminho: '/account-closure/me' },
  chaveDoEncerramento: { metodo: 'POST', caminho: '/account-closure/me/payout-key' },
  saqueDoEncerramento: { metodo: 'POST', caminho: '/account-closure/me/payout' },

  buscarArroba: { metodo: 'GET', caminho: '/merchant/nickname/:nickname' },

  validarBoleto: { metodo: 'POST', caminho: '/bank-slip/verify' },
  pagarBoleto: { metodo: 'POST', caminho: '/bank-slip/payment' },
} as const satisfies Record<string, Endpoint>;
