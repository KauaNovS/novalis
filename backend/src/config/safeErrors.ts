import { pino } from 'pino';

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

export const SAFE_INTERNAL_ERROR_MESSAGE = 'Não foi possível concluir a operação. Revise os dados e tente novamente.';
export const SAFE_IMPORT_ITEM_ERROR = 'Não foi possível importar este item. Revise os dados e tente novamente.';

export function safeErrorType(error: unknown): string {
  const name = error instanceof Error ? error.name : 'Error';
  return /^[A-Za-z][A-Za-z0-9_]{0,79}$/.test(name) ? name : 'Error';
}

export function logInternalError(operation: string, error: unknown): void {
  logger.error({ operation, errorType: safeErrorType(error) }, 'NOVALIS internal operation failed');
}
