import type { InsertResult } from 'typeorm';
import { insertedId } from './inserted-id.js';

const result = (identifiers: object[], raw: unknown = {}) =>
  ({ identifiers, raw, generatedMaps: [] }) as unknown as InsertResult;

describe('insertedId', () => {
  it('reads the generated id', () => {
    expect(insertedId(result([{ id: 15 }]))).toBe(15);
  });

  it('falls back to the MySQL insertId', () => {
    expect(insertedId(result([], { insertId: 7 }))).toBe(7);
  });

  it('fails when no id was generated', () => {
    expect(() => insertedId(result([]))).toThrow();
  });
});
