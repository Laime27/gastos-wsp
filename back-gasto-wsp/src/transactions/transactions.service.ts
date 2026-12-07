import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
  type FindOperator,
  type FindOptionsWhere,
} from 'typeorm';
import { Account } from '../accounts/account.entity.js';
import { Category } from '../categories/category.entity.js';
import { insertedId } from '../database/inserted-id.js';
import { paginate, toSkipTake, type Paginated } from '../common/pagination.js';
import { Transaction } from './transaction.entity.js';
import {
  toTransactionResponse,
  type TransactionResponse,
} from './transaction.response.js';
import {
  transactionShapeViolations,
  type TransactionShape,
} from './transaction.rules.js';
import type {
  CreateTransaction,
  ListTransactions,
  UpdateTransaction,
} from './transactions.schemas.js';

const RELATIONS = {
  account: true,
  destinationAccount: true,
  category: true,
} as const;

type ChangedField = keyof TransactionShape;

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactions: Repository<Transaction>,
    @InjectRepository(Account) private readonly accounts: Repository<Account>,
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
  ) {}

  async list(
    userId: number,
    query: ListTransactions,
  ): Promise<Paginated<TransactionResponse>> {
    const base: FindOptionsWhere<Transaction> = { userId };
    if (query.type) base.type = query.type;
    if (query.categoryId) base.categoryId = query.categoryId;
    const occurredAt = dateRange(query.from, query.to);
    if (occurredAt) base.occurredAt = occurredAt;

    const where = query.accountId
      ? [
          { ...base, accountId: query.accountId },
          { ...base, destinationAccountId: query.accountId },
        ]
      : base;

    const [rows, total] = await this.transactions.findAndCount({
      where,
      relations: RELATIONS,
      order: { occurredAt: 'DESC', createdAt: 'DESC' },
      ...toSkipTake(query),
    });
    return paginate(rows.map(toTransactionResponse), total, query);
  }

  async findOne(userId: number, id: number): Promise<TransactionResponse> {
    return toTransactionResponse(await this.findEntity(userId, id));
  }

  async create(
    userId: number,
    data: CreateTransaction,
  ): Promise<TransactionResponse> {
    await this.assertReferences(userId, data, [
      'type',
      'accountId',
      'destinationAccountId',
      'categoryId',
    ]);
    const result = await this.transactions.insert({ userId, ...data });
    return this.findOne(userId, insertedId(result));
  }

  async update(
    userId: number,
    id: number,
    data: UpdateTransaction,
  ): Promise<TransactionResponse> {
    const current = await this.findEntity(userId, id);
    const merged: TransactionShape = {
      type: data.type ?? current.type,
      accountId: data.accountId ?? current.accountId,
      destinationAccountId:
        data.destinationAccountId !== undefined
          ? data.destinationAccountId
          : current.destinationAccountId,
      categoryId:
        data.categoryId !== undefined ? data.categoryId : current.categoryId,
    };

    const violations = transactionShapeViolations(merged);
    if (violations.length > 0) {
      throw new BadRequestException(
        violations.map(
          (violation) => `${violation.path}: ${violation.message}`,
        ),
      );
    }

    const changed = (Object.keys(data) as (keyof UpdateTransaction)[]).filter(
      (key): key is ChangedField =>
        ['type', 'accountId', 'destinationAccountId', 'categoryId'].includes(
          key,
        ),
    );
    await this.assertReferences(userId, merged, changed);

    const result = await this.transactions.update({ id, userId }, data);
    if (!result.affected)
      throw new NotFoundException('Movimiento no encontrado');
    return this.findOne(userId, id);
  }

  async remove(userId: number, id: number): Promise<void> {
    const result = await this.transactions.softDelete({ id, userId });
    if (!result.affected)
      throw new NotFoundException('Movimiento no encontrado');
  }

  private async findEntity(userId: number, id: number): Promise<Transaction> {
    const transaction = await this.transactions.findOne({
      where: { id, userId },
      relations: RELATIONS,
    });
    if (!transaction) throw new NotFoundException('Movimiento no encontrado');
    return transaction;
  }

  private async assertReferences(
    userId: number,
    shape: TransactionShape,
    changed: ChangedField[],
  ) {
    if (changed.includes('accountId')) {
      await this.assertActiveAccount(userId, shape.accountId, 'La cuenta');
    }
    if (
      changed.includes('destinationAccountId') &&
      shape.destinationAccountId
    ) {
      await this.assertActiveAccount(
        userId,
        shape.destinationAccountId,
        'La cuenta destino',
      );
    }
    if (
      (changed.includes('categoryId') || changed.includes('type')) &&
      shape.categoryId
    ) {
      const category = await this.categories.findOneBy({
        id: shape.categoryId,
        userId,
      });
      if (!category)
        throw new UnprocessableEntityException('La categoría no existe');
      if (category.type !== shape.type) {
        throw new UnprocessableEntityException(
          `La categoría es de tipo ${category.type} y el movimiento de tipo ${shape.type}`,
        );
      }
    }
  }

  private async assertActiveAccount(
    userId: number,
    accountId: number,
    label: string,
  ) {
    const account = await this.accounts.findOneBy({ id: accountId, userId });
    if (!account) throw new UnprocessableEntityException(`${label} no existe`);
    if (!account.isActive)
      throw new UnprocessableEntityException(`${label} está inactiva`);
  }
}

function dateRange(from?: Date, to?: Date): FindOperator<Date> | undefined {
  if (from && to) return Between(from, to);
  if (from) return MoreThanOrEqual(from);
  if (to) return LessThanOrEqual(to);
  return undefined;
}
