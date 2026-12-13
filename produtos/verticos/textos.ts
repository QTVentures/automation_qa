/**
 * Textos exatos que o usuário vê, tirados dos cards do Linear (descrição e
 * prints) e do Figma anexado a eles. É o único lugar para atualizar quando a
 * copy mudar. Itens marcados "conferir no app" vieram só do Figma ou de um
 * print antigo e precisam ser confirmados na primeira execução (dúvida D-04
 * do plano: mensagens de Login e Conciliação não constam nas tarefas).
 */
export const TEXTOS = {
  /** QTV-1761 (redesign), QTV-2014 (Figma 907-3254), QTV-2231 (print de PROD) */
  login: {
    titulo: 'Bem-vindo de volta',
    campoEmail: 'E-mail',
    placeholderEmail: 'nome@empresa.com.br',
    campoSenha: 'Senha',
    botaoEntrar: 'Entrar',
    // Conferir no app: os três textos abaixo só aparecem no Figma do QTV-2014.
    credenciaisInvalidas: 'E-mail ou senha incorretos. Confira seus dados e tente novamente.',
    informeEmail: 'Informe o e-mail corporativo.',
    informeSenha: 'Informe sua senha.',
    /** Tela que aparece depois do login para conta com mais de um workspace (vista no app em 13/12). */
    tituloWorkspace: 'Selecione o workspace',
  },

  /** QTV-1787 (spec do Dashboard) e print do QTV-2015 */
  dashboard: {
    titulo: 'Dashboard',
    abas: {
      gestao: 'Gestão',
      financeiro: 'Financeiro',
      comercial: 'Comercial',
      operacional: 'Operacional',
    },
    /** Um KPI de cada aba, para saber qual aba está ativa. */
    kpiDaAba: {
      gestao: 'Receita do Mês',
      financeiro: 'Saldo em Caixa',
      comercial: 'Vendas do Mês',
      operacional: 'Novas Ordens de Compra',
    },
    /** Demais KPIs da aba Gestão (QTV-1787). */
    kpisDaGestao: ['Receita do Mês', 'Saldo Consolidado', 'Contas a Receber', 'Contas a Pagar'],
    moedaPadrao: 'BRL',
  },

  /** QTV-1821 */
  cobrancas: {
    abaPorCliente: 'Por cliente',
    abaTodas: 'Todas as cobranças',
    parametroDaAbaPorCliente: 'tab=clients',
    parametroDaAbaTodas: 'tab=list',
  },

  /** QTV-578, QTV-1779, QTV-2266 e QTV-2267 (prints da etapa 1) */
  conciliacao: {
    titulo: 'Nova conciliação',
    opcaoContaBancaria: 'Conta bancária',
    descricaoContaBancaria: 'Conciliar extrato de conta corrente',
    opcaoCartao: 'Cartão de crédito',
    descricaoCartao: 'Conciliar fatura de cartão',
    campoEmpresa: 'Empresa',
    campoContaBancaria: 'Conta bancária',
    campoCartao: 'Cartão de crédito',
    campoPeriodo: 'Período do extrato',
    campoBuscarAte: 'Buscar lançamentos até',
  },

  /** Gaveta de lançamento (prints do QTV-2249, QTV-2347 e QTV-2349) */
  lancamento: {
    abaInformacoes: 'Informações',
    botaoProximo: 'Próximo',
    botaoCancelar: 'Cancelar',
    campoEmpresa: 'Empresa',
    campoCompetencia: 'Data de Competência',
    campoCentroDeCusto: 'Centro de custo',
    campoCodigoDeReferencia: 'Código de Referência',
  },

  entradas: {
    botaoCriar: 'Criar entrada',
    abaCondicao: 'Condição de Recebimento',
    campoDescricao: 'Descrição',
    campoFonteDeReceita: 'Fonte de receita',
  },

  saidas: {
    botaoCriar: 'Criar saída',
    abaCondicao: 'Condição de Pagamento',
    campoNome: 'Nome da saída',
    campoTipo: 'Tipo de saída',
    campoCategoria: 'Categoria',
    campoVencimento: 'Vencimento',
    /** Rótulo do toggle no print do QTV-2347. O QTV-1858 chama de "Rateio por centro de custo". */
    /**
     * Nome acessível do switch no app (1ª execução, 13/12). O rótulo visível ao
     * lado é "Habilitar rateio por categoria / centro de custo" (QTV-1858).
     */
    toggleRateio: 'Habilitar rateio',
  },

  /** QTV-1858 (Perfis de Rateio) */
  rateio: {
    botaoNovoPerfil: 'Novo perfil',
    /** O critério de aceite cita "Salvar Perfil" e "Salvar"; a página aceita os dois. */
    botaoSalvarPerfil: /^salvar( perfil)?$/i,
  },

  /** QTV-1782 */
  planos: {
    badgeNoGateway: 'No gateway',
    badgeDisponivel: 'Disponível',
  },
} as const;
