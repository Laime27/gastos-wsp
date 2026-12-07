import {
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Account } from '../accounts/account.entity.js';
import { Category } from '../categories/category.entity.js';
import { Transaction } from './transaction.entity.js';
import { createTransactionSchema } from './transactions.schemas.js';
import { TransactionsService } from './transactions.service.js';

const userId = 1;
const accountId = 11;
const otherAccountId = 22;
const categoryId = 33;
const transactionId = 44;

describe('TransactionsService', () => {
  let service: TransactionsService;
  const transactions = { insert: vi.fn(), findOne: vi.fn(), update: vi.fn() };
  const accounts = { findOneBy: vi.fn() };
  const categories = { findOneBy: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: getRepositoryToken(Transaction), useValue: transactions },
        { provide: getRepositoryToken(Account), useValue: accounts },
        { provide: getRepositoryToken(Category), useValue: categories },
      ],
    }).compile();
    service = moduleRef.get(TransactionsService);
  });

  const expense = () =>
    createTransactionSchema.parse({
      type: 'expense',
      amount: 1500,
      accountId,
      categoryId,
    });

  it('rejects an account that belongs to nobody or another user', async () => {
    accounts.findOneBy.mockResolvedValue(null);
    await expect(service.create(userId, expense())).rejects.toThrow(
      new UnprocessableEntityException('La cuenta no existe'),
    );
    expect(accounts.findOneBy).toHaveBeenCalledWith({ id: accountId, userId });
    expect(transactions.insert).not.toHaveBeenCalled();
  });

  it('rejects an inactive account', async () => {
    accounts.findOneBy.mockResolvedValue({ id: accountId, isActive: false });
    await expect(service.create(userId, expense())).rejects.toThrow(
      'La cuenta está inactiva',
    );
  });

  it('rejects a category whose type differs from the transaction', async () => {
    accounts.findOneBy.mockResolvedValue({ id: accountId, isActive: true });
    categories.findOneBy.mockResolvedValue({ id: categoryId, type: 'income' });
    await expect(service.create(userId, expense())).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
    expect(transactions.insert).not.toHaveBeenCalled();
  });

  it('stores a valid expense scoped to the user', async () => {
    accounts.findOneBy.mockResolvedValue({ id: accountId, isActive: true });
    categories.findOneBy.mockResolvedValue({ id: categoryId, type: 'expense' });
    transactions.insert.mockResolvedValue({
      identifiers: [{ id: transactionId }],
      raw: { insertId: transactionId },
    });
    transactions.findOne.mockResolvedValue({
      id: transactionId,
      userId,
      type: 'expense',
      accountId,
    });

    await service.create(userId, expense());
    expect(transactions.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: transactionId, userId },
      }),
    );

    expect(transactions.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        userId,
        type: 'expense',
        amount: 1500,
        accountId,
        categoryId,
      }),
    );
  });

  it('validates the merged result when an update turns an expense into a transfer', async () => {
    transactions.findOne.mockResolvedValue({
      id: transactionId,
      userId,
      type: 'expense',
      accountId,
      destinationAccountId: null,
      categoryId,
    });

    await expect(
      service.update(userId, transactionId, {
        type: 'transfer',
        destinationAccountId: otherAccountId,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(transactions.update).not.toHaveBeenCalled();
  });
});
