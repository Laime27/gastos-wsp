import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { toUserResponse } from '../users/user.response.js';
import type { CreateUser } from '../users/users.schemas.js';
import { UsersService } from '../users/users.service.js';
import type { Login } from './auth.schemas.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(data: CreateUser) {
    return toUserResponse(await this.users.create(data));
  }

  async login({ email, password }: Login) {
    const credentials = await this.users.findCredentialsByEmail(email);
    const valid = await this.passwordHasher.verify(
      password,
      credentials?.passwordHash,
    );
    if (!valid || !credentials?.isActive) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }
    if (this.passwordHasher.needsRehash(credentials.passwordHash)) {
      await this.users.updatePasswordHash(
        credentials.userId,
        await this.passwordHasher.hash(password),
      );
    }
    const user = await this.users.findOrFail(credentials.userId);
    const token = await this.tokens.issue(String(user.id), {
      method: 'password',
    });
    return { ...token, tokenType: 'Bearer', user: toUserResponse(user) };
  }
}
