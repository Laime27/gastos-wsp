import { Like } from 'typeorm';

export function containsText(term: string) {
  return Like(`%${term.replace(/[\\%_]/g, (char) => `\\${char}`)}%`);
}
