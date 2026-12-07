import { paginate, paginationSchema, toSkipTake } from './pagination.js';

describe('pagination', () => {
  it('defaults to page 1 with 10 items', () => {
    expect(paginationSchema.parse({})).toEqual({ page: 1, perPage: 10 });
  });

  it('coerces query strings and rejects out of range values', () => {
    expect(paginationSchema.parse({ page: '3', perPage: '5' })).toEqual({
      page: 3,
      perPage: 5,
    });
    expect(paginationSchema.safeParse({ page: '0' }).success).toBe(false);
    expect(paginationSchema.safeParse({ perPage: '101' }).success).toBe(false);
  });

  it('translates a page into skip and take', () => {
    expect(toSkipTake({ page: 3, perPage: 10 })).toEqual({
      skip: 20,
      take: 10,
    });
  });

  it('computes the last page', () => {
    expect(paginate(['a'], 21, { page: 3, perPage: 10 }).meta).toEqual({
      page: 3,
      perPage: 10,
      total: 21,
      lastPage: 3,
    });
    expect(paginate([], 0, { page: 1, perPage: 10 }).meta.lastPage).toBe(1);
  });
});
