import { createHash, timingSafeEqual } from 'node:crypto';
import { Injectable, type ExecutionContext } from '@nestjs/common';
import {
  AuthenticationError,
  AuthenticationProvider,
  AuthenticationRegistry,
} from '@nestjs/authentication';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.schema.js';
import type { User } from '../users/user.entity.js';
import { phoneSchema } from '../users/users.schemas.js';
import { UsersService } from '../users/users.service.js';

export const BOT_KEY_HEADER = 'x-bot-key';
export const BOT_PHONE_HEADER = 'x-user-phone';

@Injectable()
export class BotAuth extends AuthenticationProvider<User> {
  private readonly keyDigest?: Buffer;

  constructor(
    private readonly users: UsersService,
    config: ConfigService<Env, true>,
    registry: AuthenticationRegistry,
  ) {
    super();
    const key = config.get('BOT_API_KEY', { infer: true });
    this.keyDigest = key ? digest(key) : undefined;
    registry.registerProvider(this, { order: 2 });
  }

  async authenticate(context: ExecutionContext) {
    const key = this.header(context, BOT_KEY_HEADER);
    if (!key) return null;
    if (!this.keyDigest || !timingSafeEqual(digest(key), this.keyDigest)) {
      throw new AuthenticationError('Clave del bot inválida', {
        code: 'invalid_bot_key',
      });
    }

    const phone = phoneSchema.safeParse(this.header(context, BOT_PHONE_HEADER));
    if (!phone.success) {
      throw new AuthenticationError('Falta el teléfono o no es válido', {
        code: 'invalid_phone',
      });
    }

    const user = await this.users.findByPhone(phone.data);
    if (!user) {
      throw new AuthenticationError('El número no está registrado', {
        code: 'phone_not_registered',
      });
    }
    if (!user.isActive) {
      throw new AuthenticationError('El usuario está desactivado', {
        code: 'user_inactive',
      });
    }
    return { user, session: { method: 'bot', phone: phone.data } };
  }

  challenge() {
    return `ApiKey header="${BOT_KEY_HEADER}"`;
  }
}

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}
