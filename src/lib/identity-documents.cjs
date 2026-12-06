const { createCipheriv, createDecipheriv, createHmac, randomBytes } = require('node:crypto');

const BRAZILIAN_STATES = new Set([
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS',
  'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC',
  'SP', 'SE', 'TO',
]);

function digitsOnly(value) { return value.replace(/\D/g, ''); }

function validCheckDigits(value, weights) {
  const digits = digitsOnly(value);
  if (digits.length !== weights[0].length + 2 || /^([0-9])\1+$/.test(digits)) return false;
  for (let position = 0; position < 2; position += 1) {
    const sequence = digits.slice(0, digits.length - 2 + position);
    const sum = [...sequence].reduce((total, digit, index) => total + Number(digit) * weights[position][index], 0);
    const remainder = sum % 11;
    const expected = remainder < 2 ? 0 : 11 - remainder;
    if (Number(digits[sequence.length]) !== expected) return false;
  }
  return true;
}

function normalizeCpf(value) {
  const digits = digitsOnly(value);
  const weights = [[10, 9, 8, 7, 6, 5, 4, 3, 2], [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]];
  return validCheckDigits(digits, weights) ? digits : null;
}

function normalizeCnpj(value) {
  const digits = digitsOnly(value);
  const weights = [[5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]];
  return validCheckDigits(digits, weights) ? digits : null;
}

function normalizeCreci(value, region) {
  const number = digitsOnly(value);
  const normalizedRegion = region.trim().toUpperCase();
  if (number.length < 3 || number.length > 10 || !BRAZILIAN_STATES.has(normalizedRegion)) return null;
  return { number, region: normalizedRegion };
}

function getKey(value, name) {
  if (!value) throw new Error(`${name} is not configured.`);
  const key = Buffer.from(value, 'base64');
  if (key.length !== 32) throw new Error(`${name} must encode 32 bytes.`);
  return key;
}

function hashIdentity(value, secrets = process.env) {
  const key = getKey(secrets.DOCUMENT_LOOKUP_HMAC_KEY, 'DOCUMENT_LOOKUP_HMAC_KEY');
  return createHmac('sha256', key).update(value, 'utf8').digest('hex');
}

function encryptIdentity(value, secrets = process.env) {
  const key = getKey(secrets.PERSONAL_DATA_ENCRYPTION_KEY, 'PERSONAL_DATA_ENCRYPTION_KEY');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return `v1.${iv.toString('base64url')}.${cipher.getAuthTag().toString('base64url')}.${ciphertext.toString('base64url')}`;
}

function decryptIdentity(value, secrets = process.env) {
  const [version, encodedIv, encodedTag, encodedCiphertext] = value.split('.');
  if (version !== 'v1' || !encodedIv || !encodedTag || !encodedCiphertext) throw new Error('Invalid encrypted identity value.');
  const key = getKey(secrets.PERSONAL_DATA_ENCRYPTION_KEY, 'PERSONAL_DATA_ENCRYPTION_KEY');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(encodedIv, 'base64url'));
  decipher.setAuthTag(Buffer.from(encodedTag, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(encodedCiphertext, 'base64url')), decipher.final()]).toString('utf8');
}

function maskIdentity(value, visibleDigits = 4) {
  if (!value) return null;
  const digits = digitsOnly(value);
  return `${'*'.repeat(Math.max(0, digits.length - visibleDigits))}${digits.slice(-visibleDigits)}`;
}

function normalizeBrazilianPhone(value) {
  const digits = digitsOnly(value);
  const national = digits.startsWith('55') && digits.length >= 12 ? digits.slice(2) : digits;
  if (national.length !== 10 && national.length !== 11) return null;
  if (national[2] === '9' && national.length !== 11) return null;
  if (national[2] !== '9' && national.length !== 10) return null;
  return `+55${national}`;
}

module.exports = { digitsOnly, normalizeCpf, normalizeCnpj, normalizeCreci, hashIdentity, encryptIdentity, decryptIdentity, maskIdentity, normalizeBrazilianPhone };
