/**
 * Período padrão do Dashboard: mês corrente, do dia 1 ao último dia
 * (regra do QTV-1787). O seletor mostra no formato "01 set 2026 - 30 set 2026"
 * (print do QTV-2015 e do QTV-2266).
 */
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] as const;

const FUSO_DO_PRODUTO = 'America/Sao_Paulo';

/** Ano e mês (1–12) de uma data no fuso de Brasília. */
function anoEMesEmBrasilia(data: Date): { ano: number; mes: number } {
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO_DO_PRODUTO, year: 'numeric', month: '2-digit' })
    .formatToParts(data);
  const ano = Number(partes.find((p) => p.type === 'year')?.value);
  const mes = Number(partes.find((p) => p.type === 'month')?.value);
  return { ano, mes };
}

export function textoDoMesCorrente(hoje: Date = new Date()): string {
  const { ano, mes } = anoEMesEmBrasilia(hoje);
  const ultimoDia = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const sigla = MESES[mes - 1];
  return `01 ${sigla} ${ano} - ${ultimoDia} ${sigla} ${ano}`;
}
