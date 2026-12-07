import { QueryFailedError } from 'typeorm';

function driverCode(error: unknown): string | undefined {
  if (!(error instanceof QueryFailedError)) return undefined;
  return (error.driverError as { code?: string } | undefined)?.code;
}

export function isUniqueViolation(error: unknown): boolean {
  return driverCode(error) === 'ER_DUP_ENTRY';
}

export function duplicatedKey(error: unknown): string | undefined {
  if (!isUniqueViolation(error)) return undefined;
  const message = (error as QueryFailedError).driverError?.message as
    string | undefined;
  return message?.match(/for key '(?:[^.']+\.)?([^']+)'/)?.[1];
}
