import { test, expect } from '@playwright/test';
import { brCodeDinamico, brCodeEstatico, comCrcErrado, crc16 } from '../dados/brcode';
import { comDigitoVerificadorErrado, umBoleto } from '../dados/boleto';

/** Verificação clássica de Luhn, escrita à parte do gerador para não testar o código com ele mesmo. */
function passaNoLuhn(numero: string): boolean {
  const soma = [...numero].reverse().reduce((total, digito, i) => {
    const n = Number(digito) * (i % 2 === 1 ? 2 : 1);
    return total + (n > 9 ? n - 9 : n);
  }, 0);
  return soma % 10 === 0;
}

/** Testes dos geradores de dados (sem navegador). */
test.describe('BR Code', () => {
  test('CRC16 bate com o valor de referência do CCITT-FALSE', () => {
    expect(crc16('123456789')).toBe('29B1');
  });

  test('estático com valor tem chave, valor e CRC válido', () => {
    const codigo = brCodeEstatico('maria@exemplo.com', { valor: 7 });
    expect(codigo).toContain('0014br.gov.bcb.pix0117maria@exemplo.com');
    expect(codigo).toContain('54047.00');
    expect(codigo.slice(-4)).toBe(crc16(codigo.slice(0, -4)));
  });

  test('estático sem valor não tem o campo 54', () => {
    expect(brCodeEstatico('maria@exemplo.com')).not.toMatch(/5404\d/);
  });

  test('dinâmico usa a URL da cobrança e o ponto de iniciação 12', () => {
    const codigo = brCodeDinamico('pix.exemplo.com/qr/v2/cobv/abc');
    expect(codigo).toContain('010212');
    expect(codigo).toContain('2530pix.exemplo.com/qr/v2/cobv/abc');
  });

  test('comCrcErrado invalida o CRC', () => {
    const codigo = comCrcErrado(brCodeEstatico('maria@exemplo.com'));
    expect(codigo.slice(-4)).not.toBe(crc16(codigo.slice(0, -4)));
  });
});

test.describe('Boleto', () => {
  test('linha digitável tem 47 dígitos e código de barras 44', () => {
    const { linhaDigitavel, codigoDeBarras } = umBoleto();
    expect(linhaDigitavel).toMatch(/^\d{47}$/);
    expect(codigoDeBarras).toMatch(/^\d{44}$/);
  });

  test('DV de cada campo passa na verificação de Luhn (módulo 10 da Febraban)', () => {
    const { linhaDigitavel: l } = umBoleto({ valor: 1234.56, campoLivre: '9876543210987654321098765' });
    for (const campoComDv of [l.slice(0, 10), l.slice(10, 21), l.slice(21, 32)]) {
      expect(passaNoLuhn(campoComDv), campoComDv).toBe(true);
    }
  });

  test('código de barras remontado da linha digitável é o mesmo gerado', () => {
    const { linhaDigitavel: l, codigoDeBarras } = umBoleto({ valor: 99.9 });
    const remontado = l.slice(0, 4) + l[32] + l.slice(33, 47) + l.slice(4, 9) + l.slice(10, 20) + l.slice(21, 31);
    expect(remontado).toBe(codigoDeBarras);
  });

  test('comDigitoVerificadorErrado muda só um dígito', () => {
    const linha = umBoleto().linhaDigitavel;
    const errada = comDigitoVerificadorErrado(linha);
    expect([...linha].filter((d, i) => d !== errada[i])).toHaveLength(1);
  });
});
