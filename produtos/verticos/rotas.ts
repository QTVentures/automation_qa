/**
 * Rotas do Verticos, num lugar só. Fonte: cards do Linear (campo "Onde testar").
 */
export const ROTAS = {
  /** QTV-2231 */
  login: '/login',
  /** QTV-1783, QTV-2353 */
  dashboard: '/dashboard',
  /** QTV-1821: Cobranças → Gestão de cobranças */
  cobrancas: '/financeiro/cobrancas/v2',
  /** QTV-1779, QTV-2267 */
  conciliacao: '/financeiro/conciliacao',
  /** QTV-2250 */
  contasAReceber: '/financeiro/contas-a-receber',
  /** QTV-2249: Financeiro > Entradas */
  entradas: '/cadastro-receita',
  /** QTV-2347, QTV-2349: Financeiro > Saídas */
  saidas: '/cadastro-despesa',
  /** QTV-1782 */
  planos: '/plataforma/planos',
  /** QTV-1818, QTV-1820: wizard de cadastro de prestador */
  novoPrestador: '/funcionarios/novo',
  /** QTV-1807: Dashboard de RH */
  dashboardDeRh: '/cestas/dashboard',
  /** VTC-05 / QTV-1887 */
  empresas: '/empresas',
  /** QTV-2353 */
  pessoas: '/cadastros/pessoas',
  usuarios: '/registro-usuarios',
} as const;

export const URL_DO_LOGIN = new RegExp(`${ROTAS.login}(\\?|$)`);
export const URL_DO_DASHBOARD = new RegExp(`${ROTAS.dashboard}(\\?|$)`);
