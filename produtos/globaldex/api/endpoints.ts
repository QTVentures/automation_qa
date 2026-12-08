import type { Endpoint } from '../../../core/http/ApiMock';

/** Endpoints do back da GlobalDex usados pelos fluxos automatizados (F01, F07, F08, F10, F12). */
export const API = {
  configuracaoDoSistema: { metodo: 'GET', caminho: '/system-settings/current' },
  loginDisponivel: { metodo: 'GET', caminho: '/feature-availability/login' },
  recuperarSenhaDisponivel: { metodo: 'GET', caminho: '/feature-availability/forgot-password' },
  login: { metodo: 'POST', caminho: '/auth/login' },

  usuarioLogado: { metodo: 'GET', caminho: '/users/logged' },
  saldo: { metodo: 'GET', caminho: '/account/balance' },
  invoices: { metodo: 'GET', caminho: '/invoices' },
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

  buscarArroba: { metodo: 'GET', caminho: '/merchant/nickname/:nickname' },

  validarBoleto: { metodo: 'POST', caminho: '/bank-slip/verify' },
  pagarBoleto: { metodo: 'POST', caminho: '/bank-slip/payment' },
} as const satisfies Record<string, Endpoint>;
