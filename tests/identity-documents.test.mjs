import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const identity = require('../src/lib/identity-documents.cjs');
const secrets = {
  PERSONAL_DATA_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString('base64'),
  DOCUMENT_LOOKUP_HMAC_KEY: Buffer.alloc(32, 9).toString('base64'),
};

test('validates CPF and CNPJ check digits and rejects repeated digits', () => {
  assert.equal(identity.normalizeCpf('529.982.247-25'), '52998224725');
  assert.equal(identity.normalizeCpf('111.111.111-11'), null);
  assert.equal(identity.normalizeCnpj('11.222.333/0001-81'), '11222333000181');
  assert.equal(identity.normalizeCnpj('11.222.333/0001-80'), null);
});

test('normalizes Brazilian CRECI and phone data', () => {
  assert.deepEqual(identity.normalizeCreci('12.345', 'sp'), { number: '12345', region: 'SP' });
  assert.equal(identity.normalizeCreci('12', 'SP'), null);
  assert.equal(identity.normalizeBrazilianPhone('(11) 98765-4321'), '+5511987654321');
  assert.equal(identity.normalizeBrazilianPhone('123'), null);
});

test('encrypts identity data and creates deterministic private lookup hashes', () => {
  const encrypted = identity.encryptIdentity('52998224725', secrets);
  assert.notEqual(encrypted, '52998224725');
  assert.equal(identity.decryptIdentity(encrypted, secrets), '52998224725');
  assert.equal(identity.hashIdentity('52998224725', secrets), identity.hashIdentity('52998224725', secrets));
  assert.notEqual(identity.hashIdentity('52998224725', secrets), identity.hashIdentity('11144477735', secrets));
  assert.equal(identity.maskIdentity('52998224725'), '*******4725');
});
