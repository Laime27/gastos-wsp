import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { idParam } from '../common/schemas.js';
import {
  createTransactionSchema,
  listTransactionsSchema,
  updateTransactionSchema,
  type CreateTransaction,
  type ListTransactions,
  type UpdateTransaction,
} from './transactions.schemas.js';
import { TransactionsService } from './transactions.service.js';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  @Get()
  list(
    @CurrentUser('id') userId: number,
    @Query({ schema: listTransactionsSchema }) query: ListTransactions,
  ) {
    return this.transactions.list(userId, query);
  }

  @Get(':id')
  findOne(
    @CurrentUser('id') userId: number,
    @Param('id', { schema: idParam }) id: number,
  ) {
    return this.transactions.findOne(userId, id);
  }

  @Post()
  create(
    @CurrentUser('id') userId: number,
    @Body({ schema: createTransactionSchema }) body: CreateTransaction,
  ) {
    return this.transactions.create(userId, body);
  }

  @Patch(':id')
  update(
    @CurrentUser('id') userId: number,
    @Param('id', { schema: idParam }) id: number,
    @Body({ schema: updateTransactionSchema }) body: UpdateTransaction,
  ) {
    return this.transactions.update(userId, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @CurrentUser('id') userId: number,
    @Param('id', { schema: idParam }) id: number,
  ): Promise<void> {
    await this.transactions.remove(userId, id);
  }
}
