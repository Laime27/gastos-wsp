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
  createAccountSchema,
  listAccountsSchema,
  updateAccountSchema,
  type CreateAccount,
  type ListAccounts,
  type UpdateAccount,
} from './accounts.schemas.js';
import { AccountsService } from './accounts.service.js';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accounts: AccountsService) {}

  @Get()
  list(
    @CurrentUser('id') userId: number,
    @Query({ schema: listAccountsSchema }) query: ListAccounts,
  ) {
    return this.accounts.list(userId, query);
  }

  @Get(':id')
  findOne(
    @CurrentUser('id') userId: number,
    @Param('id', { schema: idParam }) id: number,
  ) {
    return this.accounts.findOne(userId, id);
  }

  @Post()
  create(
    @CurrentUser('id') userId: number,
    @Body({ schema: createAccountSchema }) body: CreateAccount,
  ) {
    return this.accounts.create(userId, body);
  }

  @Patch(':id')
  update(
    @CurrentUser('id') userId: number,
    @Param('id', { schema: idParam }) id: number,
    @Body({ schema: updateAccountSchema }) body: UpdateAccount,
  ) {
    return this.accounts.update(userId, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @CurrentUser('id') userId: number,
    @Param('id', { schema: idParam }) id: number,
  ): Promise<void> {
    await this.accounts.remove(userId, id);
  }
}
