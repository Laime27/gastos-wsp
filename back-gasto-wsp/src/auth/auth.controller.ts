import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { createUserSchema, type CreateUser } from '../users/users.schemas.js';
import { loginSchema, type Login } from './auth.schemas.js';
import { AuthService } from './auth.service.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body({ schema: createUserSchema }) body: CreateUser) {
    return this.auth.register(body);
  }

  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: loginSchema }) body: Login) {
    return this.auth.login(body);
  }
}
