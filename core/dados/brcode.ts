/**
 * Gera BR Codes (PIX Copia e Cola) válidos, no padrão EMV do Banco Central,
 * com CRC16 correto. Serve para testar leitura e pagamento sem depender de um
 * código real.
 */

const GUI_PIX = 'br.gov.bcb.pix';

function campo(id: string, valor: string): string {
  return `${id}${String(valor.length).padStart(2, '0')}${valor}`;
}

/** CRC16/CCITT-FALSE (polinômio 0x1021, início 0xFFFF), como pede o manual do BR Code. */
export function crc16(texto: string): string {
  let crc = 0xffff;
  for (const byte of Buffer.from(texto, 'utf8')) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

interface OpcoesBrCode {
  readonly recebedor?: string;
  readonly cidade?: string;
  readonly valor?: number;
  readonly txid?: string;
}

function montar(contaPix: string, dinamico: boolean, opcoes: OpcoesBrCode): string {
  const { recebedor = 'MARIA RECEBEDORA', cidade = 'SAO PAULO', valor, txid = '***' } = opcoes;
  const semCrc =
    campo('00', '01') +
    (dinamico ? campo('01', '12') : '') +
    campo('26', contaPix) +
    campo('52', '0000') +
    campo('53', '986') +
    (valor !== undefined ? campo('54', valor.toFixed(2)) : '') +
    campo('58', 'BR') +
    campo('59', recebedor.slice(0, 25)) +
    campo('60', cidade.slice(0, 15)) +
    campo('62', campo('05', txid)) +
    '6304';
  return semCrc + crc16(semCrc);
}

/** BR Code estático (chave PIX), com ou sem valor. */
export function brCodeEstatico(chave: string, opcoes: OpcoesBrCode = {}): string {
  return montar(campo('00', GUI_PIX) + campo('01', chave), false, opcoes);
}

/** BR Code dinâmico (cobrança com URL do PSP); o valor vem da consulta, não do código. */
export function brCodeDinamico(urlDaCobranca: string, opcoes: Omit<OpcoesBrCode, 'valor'> = {}): string {
  return montar(campo('00', GUI_PIX) + campo('25', urlDaCobranca), true, opcoes);
}

/** Troca o CRC por um errado: o código deixa de decodificar. */
export function comCrcErrado(brCode: string): string {
  const crc = brCode.slice(-4);
  return brCode.slice(0, -4) + (crc === '0000' ? '0001' : '0000');
}
