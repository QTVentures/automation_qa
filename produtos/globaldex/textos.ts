/**
 * Textos exatos que o usuário vê, tirados dos roteiros de QA no Linear
 * (F01 = GDX-1098, F06 = GDX-1107, F07 = GDX-1108, F08 = GDX-1109,
 * F10 = GDX-1111, F11 = GDX-1112, F12 = GDX-1113, F14 = GDX-1115,
 * F17 = GDX-1118, F18 = GDX-1119, F20 = GDX-1121, F26 = GDX-1127) e dos
 * cards de bug citados. É o único lugar para atualizar quando o Figma ou a copy mudar.
 *
 * Atenção: o F07 escreve "Confirmar e transferir" e o F08/F12 "Confirmar e
 * Transferir"; por isso as páginas procuram esse botão sem diferenciar maiúsculas.
 */
export const TEXTOS = {
  rotas: {
    onboarding: '/onboarding',
    entrar: '/signin',
    doisFatores: '/two-factor',
    home: '/',
    enviarPix: '/pay/pix',
    valorPix: '/send/pix-amount',
    revisaoPix: '/send/review',
    sucessoPix: '/send/success',
    statusKyc: '/status/kyc',
    copiaECola: '/pay/pix-code',
    revisaoCopiaECola: '/pay/pix/review',
    sucessoCopiaECola: '/pay/pix/success',
    pagarPorArroba: '/pay/pix/nickname',
    boleto: '/pay/boleto',
    revisaoBoleto: '/pay/boleto/review',
    sucessoBoleto: '/pay/boleto/success',
    perfil: '/profile',
    /** Escondido do Perfil por decisão de produto: só abre pela URL (F26). */
    encerramento: '/profile/close-account',
    encerramentoSaldo: '/profile/close-account/balance',
    encerramentoConfirmar: '/profile/close-account/confirm',
    encerramentoConcluido: '/profile/close-account/closed',
    receberPix: '/receive/pix',
    gerandoCobranca: '/receive/pix/generating',
    cobrancaGerada: '/receive/pix/charge',
    cobrancas: '/receive/charges',
    extrato: '/statement',
    /** + `/:invoiceId` */
    estorno: '/statement/refund',
    /** + `/:id` */
    comprovante: '/statement/receipt',
  },

  login: {
    titulo: 'Entrar',
    campoEmail: 'Seu e-mail',
    campoSenha: 'Digite sua senha',
    botaoEntrar: 'Entrar',
    informeEmail: 'Informe seu e-mail',
    informeSenha: 'Informe sua senha',
    emailInvalido: 'E-mail inválido',
    credenciaisInvalidas: 'Não foi possível entrar. Confira suas credenciais.',
    sessaoExpirada: 'Sua sessão expirou',
  },

  doisFatores: {
    titulo: 'Confirme sua identidade',
    instrucao: 'Digite o código gerado no seu aplicativo de autenticação.',
    botaoContinuar: 'Continuar',
    codigoCurto: 'Código precisa ter 6 dígitos',
    codigoInvalido: 'Código inválido. Tente novamente.',
    muitasTentativas: 'Muitas tentativas. Entre novamente.',
  },

  pix: {
    quemPagar: 'Quem você deseja pagar?',
    campoDestino: 'Chave PIX, Nome, @',
    consultando: 'Consultando recebedor...',
    botaoContinuar: 'Continuar',
    recebedorNaoEncontrado: 'Não encontramos o recebedor dessa chave.',
    chaveInvalida: 'Chave ou código inválido. Confira os dados e tente novamente.',

    tituloValor: 'Quanto você quer enviar?',
    disponivel: 'Disponível:',
    saldoInsuficiente: 'Saldo insuficiente',
    botaoRevisar: 'Revisar',

    tituloRevisao: 'Revisar dados',
    impostosETarifas: 'Impostos e tarifas totais',
    botaoConfirmarTransferencia: 'Confirmar e transferir',
    tarifaFalhaRede: 'Não foi possível calcular a tarifa. Tente de novo.',
    tarifaFalhaDados: 'Não foi possível calcular a tarifa deste Pix. Confira os dados ou fale com o suporte.',

    tituloConfirmacao: 'Confirme a transferência',
    campoCodigo: 'ou use seu código de 6 dígitos',
    botaoConfirmarPagamento: 'Confirmar pagamento',
    pixNaoConcluido: 'Não foi possível concluir o Pix. Tente de novo.',

    ativeDoisFatores: 'Ative a verificação em duas etapas',
    botaoAtivarVerificacao: 'Ativar verificação',

    fundosInsuficientes: 'Fundos insuficientes',
    botaoAdicionarDinheiro: 'Adicionar dinheiro',
    botaoTalvezMaisTarde: 'Talvez mais tarde',

    pronto: 'Pronto!',
    enviado: 'Enviado',
    compartilharComprovante: 'Compartilhar comprovante',
    verNoExtrato: 'Ver no extrato',
    naoFoiPossivelConcluir: 'Não foi possível concluir',
    botaoConcluir: 'Concluir',
    /** Promessa indevida da EST-01 quando o provedor recusa (bug GDX-1101, item 1). */
    nenhumValorDebitado: 'Nenhum valor foi debitado da sua conta.',
  },

  /** Tutorial de boas-vindas depois do primeiro login (textos do código do front). */
  tutorial: {
    titulo: 'Boas-vindas à sua conta global',
    pular: 'Pular tutorial',
  },

  /** F08 · GDX-1109 */
  copiaECola: {
    titulo: 'Pagar PIX',
    instrucao: 'Digite ou cole o código',
    campoCodigo: 'Código PIX copia e cola',
    botaoContinuar: 'Continuar',
    codigoInvalido: 'Código PIX inválido',
  },

  /** F10 · GDX-1111 */
  arroba: {
    botaoPagarPorArroba: 'Pagar por @',
    titulo: 'Pagar por @',
    instrucao: 'Digite o @ de quem vai receber',
    procurando: 'Procurando @...',
    naoEncontrado: 'Nenhum usuário encontrado para esse @.',
    formatoInvalido: 'Use apenas letras e números (3 a 32 caracteres).',
    erroNaBusca: 'Não foi possível buscar esse @. Tente novamente.',
    naoPodeEnviar: 'Não é possível enviar para este @',
    orientacaoRecusa: 'Confira o @ ou envie por uma chave Pix.',
  },

  /** F12 · GDX-1113 */
  boleto: {
    titulo: 'Pagar boleto',
    instrucao: 'Digite ou cole o código',
    campoCodigo: 'Linha digitável ou código de barras',
    botaoContinuar: 'Continuar',
    validando: 'Validando o boleto...',
    dadosDoBoleto: 'Dados do boleto',
    beneficiario: 'Beneficiário',
    vencimento: 'Vencimento',
    naoConseguimosLer: 'Não conseguimos ler este boleto',
    botaoDigitarNovamente: 'Digitar novamente',
    falhaNaValidacao: 'Não foi possível validar os dados do boleto.',
    botaoTentarDeNovo: 'Tentar de novo',
    falhaNoPagamento: 'Não foi possível pagar o boleto. Tente novamente.',
    boletoPago: 'BOLETO PAGO',
  },

  /** F06 · GDX-1107 (o seletor fica só no Perfil: card "CONTA ATIVA" → "Trocar") */
  conta: {
    contaAtiva: 'CONTA ATIVA',
    botaoTrocar: 'Trocar',
    tituloSeletor: 'Escolha a conta',
    explicacaoSeletor: 'Saldo, extrato e chaves PIX são separados em cada conta.',
    nominal: 'Conta Nominal',
    descricaoNominal: 'Conta no seu nome',
    central: 'Conta Central',
    descricaoCentral: 'Conta GlobalDex',
    botaoContinuarComNominal: 'Continuar com a Conta Nominal',
    usandoNominal: 'Você está usando a Conta Nominal',
    saldoCarregando: '—',
    /** GDX-1099: rótulo da revisão do PIX e a instituição fixa que aparece para qualquer conta. */
    contaDeOrigem: 'Conta de origem',
    instituicaoFixaDaRevisao: 'BANDEX SERVICOS FINANCEIROS LTDA',
  },

  /** F14 · GDX-1115 */
  receber: {
    botaoReceber: 'Receber',
    gerarCobrancaPix: 'Gerar uma cobrança PIX',
    titulo: 'Cobrança PIX',
    pergunta: 'Qual o valor da cobrança?',
    cobrandoEsseValor: 'COBRANDO ESSE VALOR',
    botaoGerarCobranca: 'Gerar cobrança',
    gerando: 'Gerando sua cobrança',
    cobrancaGerada: 'Cobrança gerada',
    valor: 'Valor:',
    codigoCopiaECola: 'Código copia e cola:',
    botaoCopiar: 'Copiar',
    compartilharQr: 'Compartilhar código QR',
    codigoCopiado: 'Código copiado',
    naoFoiPossivelGerar: 'Não foi possível gerar',
    botaoTentarDeNovo: 'Tentar de novo',
    botaoVoltarAoInicio: 'Voltar ao início',
  },

  /** F18 · GDX-1119 */
  comprovante: {
    tituloRecebimentoPix: 'Comprovante de recebimento PIX',
    tituloReembolsoRecebido: 'Comprovante de reembolso recebido',
    tituloRecebimentoReembolsado: 'Comprovante de recebimento reembolsado',
    tituloReembolsoSolicitado: 'Comprovante de reembolso solicitado',
    tituloTransferencia: 'Comprovante de transferência',
    valorPago: 'Valor pago',
    voceRecebeuExatamente: 'Você recebeu exatamente',
    voceEnviou: 'Você enviou',
    totalDebitado: 'Total debitado',
    impostosETarifas: 'Impostos e tarifas totais',
    dataEHora: 'Data e hora',
    dadosDoRemetente: 'Dados do remetente',
    nome: 'Nome',
    instituicao: 'Instituição',
    idDaTransacao: 'ID da transação',
    valorReembolsado: 'Valor reembolsado',
    verTaxas: 'ver taxas',
    tituloTaxas: 'Taxas',
    detalhamentoDasTaxas: 'Detalhamento das taxas',
    botaoEntendi: 'Entendi',
    botaoCompartilhar: 'Compartilhar',
    comprovanteBaixado: 'Comprovante baixado',
    botaoReembolso: 'Reembolso',
  },

  /** F20 · GDX-1121 */
  estorno: {
    titulo: 'Estornar PIX',
    pergunta: 'Quanto você quer estornar?',
    disponivel: 'Disponível para estornar',
    campoMensagem: 'Mensagem pro pagador (opcional)',
    botaoContinuar: 'Continuar',
    tituloConfirmacao: 'Confirme o estorno',
    explicacaoConfirmacao: 'Esta ação devolve o dinheiro pro pagador. Autentique para liberar.',
    /** O roteiro diz só "confirmar": as páginas procuram sem diferenciar maiúsculas. */
    botaoConfirmar: 'confirmar',
    estornoSolicitado: 'Estorno solicitado',
    /** O roteiro corta a frase em "Pedido enviado ao banco…". */
    pedidoEnviado: 'Pedido enviado ao banco',
    valorZero: 'Informe um valor maior que zero.',
    acimaDoDisponivel: 'Valor acima do disponível pra estornar.',
    mensagemLonga: 'A mensagem pode ter no máximo 140 caracteres.',
    codigoInvalido: 'Código inválido. Tenta de novo.',
    semSegundoFator: 'Ative o 2FA ou cadastre uma passkey antes de estornar.',
    saldoInsuficiente: 'Saldo insuficiente pra cobrir o estorno.',
    bancoRecusou: 'O banco recusou o estorno. Tenta mais tarde.',
    jaRegistrado: 'Estorno já registrado',
    jaEstavaSendoEstornada: 'Essa fatura já estava sendo estornada.',
    /** O roteiro corta a frase em "Muitas tentativas…". */
    muitasTentativas: 'Muitas tentativas',
  },

  /** F26 · GDX-1127 e GDX-1131 */
  encerramento: {
    pergunta: 'Por que você quer encerrar?',
    motivos: ['Não uso mais a conta', 'Encontrei uma opção melhor', 'Tive problemas com o app', 'Outro motivo'],
    botaoContinuar: 'Continuar',
    voceAindaTemSaldo: 'Você ainda tem saldo',
    /** "Transfira os R$ 1.234,56 da sua conta antes de encerrá-la." (GDX-1131) */
    avisoDeSaldoAntes: 'Transfira os',
    avisoDeSaldoDepois: 'da sua conta antes de encerrá-la.',
    botaoTransferirSaldo: 'Transferir saldo',
    botaoVoltar: 'Voltar',
    botaoEncerrarMesmoComSaldo: 'Encerrar mesmo com saldo',
    tituloEncerrarConta: 'Encerrar conta',
    /** O roteiro corta a frase em "Essa ação não pode ser desfeita…". */
    naoPodeSerDesfeita: 'Essa ação não pode ser desfeita',
    botaoSimEncerrar: 'Sim, encerrar',
    botaoNaoManter: 'Não, manter conta',
    /** O roteiro diz só "confirmar" no passo do código. */
    botaoConfirmarCodigo: 'confirmar',
    contaEncerrada: 'Conta encerrada',
    botaoSair: 'Sair',
    chaveEmAnalise: 'Chave em análise. Assim que liberada, voltamos pra confirmação.',
    erroNaChave: 'Não foi possível validar a chave agora.',
    codigoInvalido: 'Código inválido ou expirado. Tente de novo.',
  },

  /** F11 · GDX-1112 (linhas do extrato e da Home) e F17 · GDX-1118 (tela do extrato) */
  extrato: {
    saldoDisponivel: 'Seu saldo disponível',
    campoBusca: 'Pesquisar',
    botaoFiltrar: 'Filtrar',
    botaoPeriodo: 'Período',
    botaoExportar: 'Exportar',
    hoje: 'Hoje',
    ontem: 'Ontem',
    filtroTodas: 'Todas',
    filtroEntradas: 'Entradas',
    filtroSaidas: 'Saídas',
    ultimos7Dias: 'Últimos 7 dias',
    ultimos30Dias: 'Últimos 30 dias',
    ultimos90Dias: 'Últimos 90 dias',
    personalizado: 'Personalizado',
    botaoAplicar: 'Aplicar',
    carregandoMaisAntigas: 'Carregando movimentações mais antigas',
    valorInvalido: 'R$ —',
    transferenciaEnviada: 'Transferência enviada',
    transferenciaRecebida: 'Transferência recebida',
    rotuloDoStatus: { FAILED: 'Falhou', CANCELLED: 'Cancelado', CANCELED: 'Cancelado', EXPIRED: 'Expirado' },
    pixNaoEnviado: 'PIX não enviado',
    transferenciaNaoEnviada: 'Transferência não enviada',
    boletoNaoPago: 'Boleto não pago',
    reembolsado: 'Reembolsado',
  },
} as const;
