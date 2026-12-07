import { transactionShapeViolations } from './transaction.rules.js';

const accountId = 11;
const otherAccountId = 22;
const categoryId = 33;

describe('transactionShapeViolations', () => {
  it('accepts an expense with category and no destination', () => {
    expect(
      transactionShapeViolations({ type: 'expense', accountId, categoryId }),
    ).toEqual([]);
  });

  it('requires a category for income and expense', () => {
    expect(
      transactionShapeViolations({
        type: 'income',
        accountId,
        categoryId: null,
      }),
    ).toEqual([
      {
        path: 'categoryId',
        message: 'Los ingresos y gastos requieren categoría',
      },
    ]);
  });

  it('rejects a destination account outside transfers', () => {
    const violations = transactionShapeViolations({
      type: 'expense',
      accountId,
      categoryId,
      destinationAccountId: otherAccountId,
    });
    expect(violations.map((v) => v.path)).toEqual(['destinationAccountId']);
  });

  it('accepts a transfer between two accounts', () => {
    expect(
      transactionShapeViolations({
        type: 'transfer',
        accountId,
        destinationAccountId: otherAccountId,
      }),
    ).toEqual([]);
  });

  it('requires a different destination and no category for transfers', () => {
    const violations = transactionShapeViolations({
      type: 'transfer',
      accountId,
      destinationAccountId: accountId,
      categoryId,
    });
    expect(violations.map((v) => v.path)).toEqual([
      'destinationAccountId',
      'categoryId',
    ]);
  });
});
