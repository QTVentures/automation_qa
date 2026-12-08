import { TOTP } from 'otpauth';

/**
 * Gera o código de 6 dígitos do autenticador a partir do segredo base32
 * (o mesmo que o app mostra ao ativar o 2FA). Evita depender de celular.
 */
export function codigoTotp(segredoBase32: string): string {
  return new TOTP({ secret: segredoBase32.replace(/\s/g, ''), digits: 6, period: 30 }).generate();
}
