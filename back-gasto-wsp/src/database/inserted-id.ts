import type { InsertResult } from 'typeorm';

export function insertedId(result: InsertResult): number {
  const id = Number(
    result.identifiers[0]?.id ?? (result.raw as { insertId?: number }).insertId,
  );
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('No se obtuvo el id del registro insertado');
  }
  return id;
}
