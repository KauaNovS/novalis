import { describe, expect, it } from 'vitest';
import { SAFE_IMPORT_ITEM_ERROR, SAFE_INTERNAL_ERROR_MESSAGE, safeErrorType } from '../config/safeErrors.js';

describe('sanitized internal errors', () => {
  it('exposes only a normalized error class, never the exception message', () => {
    const error = new Error('postgresql://user:secret@db.example.test/private?token=secret');
    expect(safeErrorType(error)).toBe('Error');
    expect(SAFE_INTERNAL_ERROR_MESSAGE).not.toContain('secret');
    expect(SAFE_INTERNAL_ERROR_MESSAGE).not.toContain('postgresql://');
  });

  it('normalizes unsafe names and non-Error values', () => {
    expect(safeErrorType({ name: 'Bad name', message: 'sensitive' })).toBe('Error');
    expect(safeErrorType('sensitive connection string')).toBe('Error');
  });

  it('uses generic public text for row-level import failures', () => {
    expect(SAFE_IMPORT_ITEM_ERROR).not.toContain('secret');
    expect(SAFE_IMPORT_ITEM_ERROR).not.toContain('database');
  });
});
