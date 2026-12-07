import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, type FindOptionsWhere } from 'typeorm';
import { insertedId } from '../database/inserted-id.js';
import { paginate, toSkipTake, type Paginated } from '../common/pagination.js';
import { containsText } from '../common/search.js';
import { Transaction } from '../transactions/transaction.entity.js';
import { Account } from './account.entity.js';
import { toAccountResponse, type AccountResponse } from './account.response.js';
import type {
  CreateAccount,
  ListAccounts,
  UpdateAccount,
} from './accounts.schemas.js';

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(Account) private readonly accounts: Repository<Account>,
    @InjectRepository(Transaction)
    private readonly transactions: Repository<Transaction>,
  ) {}

  async list(
    userId: number,
    query: ListAccounts,
  ): Promise<Paginated<AccountResponse>> {
    const where: FindOptionsWhere<Account> = { userId };
    if (query.type) where.type = query.type;
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.search) where.name = containsText(query.search);

    const [rows, total] = await this.accounts.findAndCount({
      where,
      order: { name: 'ASC', createdAt: 'ASC' },
      ...toSkipTake(query),
    });
    const movements = await this.movements(
      userId,
      rows.map((row) => row.id),
    );
    return paginate(
      rows.map((row) => toAccountResponse(row, movements.get(row.id))),
      total,
      query,
    );
  }

  async findOne(userId: number, id: number): Promise<AccountResponse> {
    const account = await this.accounts.findOneBy({ id, userId });
    if (!account) throw new NotFoundException('Cuenta no encontrada');
    const movements = await this.movements(userId, [id]);
    return toAccountResponse(account, movements.get(id));
  }

  async create(userId: number, data: CreateAccount): Promise<AccountResponse> {
    const result = await this.accounts.insert({ userId, ...data });
    return this.findOne(userId, insertedId(result));
  }

  async update(
    userId: number,
    id: number,
    data: UpdateAccount,
  ): Promise<AccountResponse> {
    const result = await this.accounts.update({ id, userId }, data);
    if (!result.affected) throw new NotFoundException('Cuenta no encontrada');
    return this.findOne(userId, id);
  }

  async remove(userId: number, id: number): Promise<void> {
    const result = await this.accounts.softDelete({ id, userId });
    if (!result.affected) throw new NotFoundException('Cuenta no encontrada');
  }

  private async movements(
    userId: number,
    accountIds: number[],
  ): Promise<Map<number, number>> {
    const totals = new Map<number, number>();
    if (accountIds.length === 0) return totals;

    const [outgoing, incoming] = await Promise.all([
      this.transactions
        .createQueryBuilder('t')
        .select('t.account_id', 'accountId')
        .addSelect(
          "SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END)",
          'total',
        )
        .where({ userId, accountId: In(accountIds) })
        .groupBy('t.account_id')
        .getRawMany<{ accountId: number; total: string }>(),
      this.transactions
        .createQueryBuilder('t')
        .select('t.destination_account_id', 'accountId')
        .addSelect('SUM(t.amount)', 'total')
        .where({
          userId,
          type: 'transfer',
          destinationAccountId: In(accountIds),
        })
        .groupBy('t.destination_account_id')
        .getRawMany<{ accountId: number; total: string }>(),
    ]);

    for (const row of [...outgoing, ...incoming]) {
      totals.set(
        row.accountId,
        (totals.get(row.accountId) ?? 0) + Number(row.total),
      );
    }
    return totals;
  }
}
