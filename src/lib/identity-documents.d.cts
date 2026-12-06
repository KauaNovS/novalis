type IdentitySecrets = {
  PERSONAL_DATA_ENCRYPTION_KEY?: string;
  DOCUMENT_LOOKUP_HMAC_KEY?: string;
};

declare function digitsOnly(value: string): string;
declare function normalizeCpf(value: string): string | null;
declare function normalizeCnpj(value: string): string | null;
declare function normalizeCreci(value: string, region: string): { number: string; region: string } | null;
declare function hashIdentity(value: string, secrets?: IdentitySecrets): string;
declare function encryptIdentity(value: string, secrets?: IdentitySecrets): string;
declare function decryptIdentity(value: string, secrets?: IdentitySecrets): string;
declare function maskIdentity(value: string | null | undefined, visibleDigits?: number): string | null;
declare function normalizeBrazilianPhone(value: string): string | null;

declare const identityDocuments: {
  digitsOnly: typeof digitsOnly;
  normalizeCpf: typeof normalizeCpf;
  normalizeCnpj: typeof normalizeCnpj;
  normalizeCreci: typeof normalizeCreci;
  hashIdentity: typeof hashIdentity;
  encryptIdentity: typeof encryptIdentity;
  decryptIdentity: typeof decryptIdentity;
  maskIdentity: typeof maskIdentity;
  normalizeBrazilianPhone: typeof normalizeBrazilianPhone;
};

export = identityDocuments;
