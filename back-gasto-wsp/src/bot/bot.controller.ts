import { Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Authenticate, CurrentUser } from '@nestjs/authentication';
import { JwtAuth } from '../auth/jwt-auth.provider.js';
import type { User } from '../users/user.entity.js';
import { BotService } from './bot.service.js';

@Authenticate({ providers: [JwtAuth] })
@Controller('bot')
export class BotController {
  constructor(private readonly bot: BotService) {}

  @Get('status')
  status(@CurrentUser() user: User) {
    this.bot.assertAdmin(user);
    return this.bot.status();
  }

  @Post('logout')
  @HttpCode(200)
  logout(@CurrentUser() user: User) {
    this.bot.assertAdmin(user);
    return this.bot.logout();
  }
}
