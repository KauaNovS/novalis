import { describe, expect, it } from 'vitest';
import { isMasterRole } from '../modules/api/authorization.js';

describe('intelligence API access policy', () => {
  it('allows only the MASTER role to import or reprocess project data', () => {
    expect(isMasterRole('MASTER')).toBe(true);
    expect(isMasterRole('BROKER')).toBe(false);
    expect(isMasterRole('ADMIN')).toBe(false);
    expect(isMasterRole(undefined)).toBe(false);
  });
});
