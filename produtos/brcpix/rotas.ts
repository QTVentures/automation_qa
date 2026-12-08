/** Rotas do painel do BrcPix, num lugar só. */
export const ROTAS = {
  entrar: '/entrar',
  cadastro: '/cadastro',
  docs: '/docs',
  painel: '/painel',
  swap: '/painel/swap',
  saques: '/painel/saques',
  cobrancas: '/painel/cobrancas',
  transacoes: '/painel/transacoes',
  clientes: '/painel/clientes',
  catalogo: '/painel/catalog',
  checkout: '/painel/checkout',
  comissoes: '/painel/comissoes',
  indicacoes: '/painel/indicacoes',
  contas: '/painel/contas',
  carteira: '/painel/carteira',
  integracoes: '/painel/integracoes',
  botsTelegram: '/painel/telegram-bots',
  perfil: '/painel/perfil',
} as const;

export const URL_DO_ENTRAR = new RegExp(ROTAS.entrar);
