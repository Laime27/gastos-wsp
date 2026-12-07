import { Body, Controller, Delete, Get, HttpCode, Patch } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { toUserResponse } from './user.response.js';
import { updateUserSchema, type UpdateUser } from './users.schemas.js';
import { UsersService } from './users.service.js';

@Controller('users/me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  async show(@CurrentUser('id') userId: number) {
    return toUserResponse(await this.users.findOrFail(userId));
  }

  @Patch()
  async update(
    @CurrentUser('id') userId: number,
    @Body({ schema: updateUserSchema }) body: UpdateUser,
  ) {
    return toUserResponse(await this.users.update(userId, body));
  }

  @Delete()
  @HttpCode(204)
  async remove(@CurrentUser('id') userId: number): Promise<void> {
    await this.users.remove(userId);
  }
}
