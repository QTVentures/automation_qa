/**
 * Dados que dependem da conta de teste do .env (BRCPIX_PADRAO_*).
 * Se a conta mudar, atualize aqui.
 */
export const CONTA_DE_TESTE = {
  /** Trecho do CNPJ da chave PIX padrão da carteira. */
  cnpjDaChavePix: '43.569.475',
  prefixoDoCodigoDeIndicacao: 'BRC-',
  dominioDoCatalogo: 'brcpix.to/catalog/',
  dominioDoCheckout: 'brcpix.to/checkout/',
  baseDaApiPublica: 'https://api.brcpix.to',
  redePadraoDoCheckout: 'Ethereum',
} as const;
