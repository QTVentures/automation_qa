/**
 * Gera linhas digitáveis de boleto bancário (47 dígitos) com os dígitos
 * verificadores corretos (módulo 10 nos campos, módulo 11 no geral).
 */

function modulo10(numero: string): string {
  let soma = 0;
  let peso = 2;
  for (const digito of [...numero].reverse()) {
    const produto = Number(digito) * peso;
    soma += produto > 9 ? produto - 9 : produto;
    peso = peso === 2 ? 1 : 2;
  }
  return String((10 - (soma % 10)) % 10);
}

function modulo11(numero: string): string {
  let soma = 0;
  let peso = 2;
  for (const digito of [...numero].reverse()) {
    soma += Number(digito) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const dv = 11 - (soma % 11);
  return dv === 0 || dv === 10 || dv === 11 ? '1' : String(dv);
}

interface OpcoesBoleto {
  /** Código do banco (3 dígitos). */
  readonly banco?: string;
  readonly valor?: number;
  /** Fator de vencimento (4 dígitos). */
  readonly fatorVencimento?: string;
  /** Campo livre do banco (25 dígitos). */
  readonly campoLivre?: string;
}

export interface Boleto {
  readonly codigoDeBarras: string;
  readonly linhaDigitavel: string;
}

export function umBoleto(opcoes: OpcoesBoleto = {}): Boleto {
  const {
    banco = '341',
    valor = 150.75,
    fatorVencimento = '9999',
    campoLivre = '1234567890123456789012345',
  } = opcoes;
  const moeda = '9';
  const valorEmCentavos = String(Math.round(valor * 100)).padStart(10, '0');

  const semDv = banco + moeda + fatorVencimento + valorEmCentavos + campoLivre;
  const dvGeral = modulo11(semDv);
  const codigoDeBarras = banco + moeda + dvGeral + fatorVencimento + valorEmCentavos + campoLivre;

  const campo1 = banco + moeda + campoLivre.slice(0, 5);
  const campo2 = campoLivre.slice(5, 15);
  const campo3 = campoLivre.slice(15, 25);
  const linhaDigitavel =
    campo1 + modulo10(campo1) +
    campo2 + modulo10(campo2) +
    campo3 + modulo10(campo3) +
    dvGeral +
    fatorVencimento + valorEmCentavos;

  return { codigoDeBarras, linhaDigitavel };
}

/** Mesma linha com o dígito verificador do primeiro campo trocado. */
export function comDigitoVerificadorErrado(linhaDigitavel: string): string {
  const posicaoDoDv = 9;
  const errado = String((Number(linhaDigitavel[posicaoDoDv]) + 1) % 10);
  return linhaDigitavel.slice(0, posicaoDoDv) + errado + linhaDigitavel.slice(posicaoDoDv + 1);
}
