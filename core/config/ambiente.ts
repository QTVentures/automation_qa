/**
 * Lê uma variável de ambiente obrigatória. Falha cedo, com uma mensagem que
 * diz o que preencher, em vez de deixar o teste quebrar mais adiante.
 */
export function variavelObrigatoria(nome: string, padrao?: string): string {
  const valor = process.env[nome] ?? padrao;
  if (!valor) {
    throw new Error(`Variável de ambiente ${nome} não definida. Veja o .env.example.`);
  }
  return valor;
}

export function variavelOpcional(nome: string): string | undefined {
  const valor = process.env[nome];
  return valor && valor.trim() !== '' ? valor : undefined;
}
