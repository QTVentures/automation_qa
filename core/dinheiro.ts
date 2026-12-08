const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** 7 → "R$ 7,00", com o espaço comum no lugar do espaço inseparável do Intl. */
export function emReais(valor: number): string {
  return formatador.format(valor).replace(/ /g, ' ');
}

/** Regex que aceita "R$ 7,00" com espaço comum ou inseparável, como o front pode renderizar. */
export function regexDeReais(valor: number): RegExp {
  const texto = emReais(valor).replace('R$ ', '').replace(/[.]/g, '\\.');
  return new RegExp(`R\\$\\s?${texto}`);
}

/** Dígitos que se digitam num campo com máscara de moeda: 7 → "700" (centavos). */
export function digitosEmCentavos(valor: number): string {
  return String(Math.round(valor * 100));
}
