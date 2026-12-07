import {
  BadGatewayException,
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.schema.js';
import type { User } from '../users/user.entity.js';
import { offlineStatus, type BotStatusResponse } from './bot.response.js';

const BOT_TIMEOUT_MS = 5_000;

class BotUnreachableError extends Error {}

@Injectable()
export class BotService {
  private readonly url: string;
  private readonly key?: string;
  private readonly admins: string[];

  constructor(config: ConfigService<Env, true>) {
    this.url = config.get('BOT_URL', { infer: true }).replace(/\/$/, '');
    this.key = config.get('BOT_API_KEY', { infer: true });
    this.admins = config
      .get('BOT_ADMIN_PHONES', { infer: true })
      .split(',')
      .map((phone) => phone.replace(/\D/g, ''))
      .filter(Boolean);
  }

  assertAdmin(user: Pick<User, 'phone'>): void {
    if (this.admins.length > 0 && !this.admins.includes(user.phone)) {
      throw new ForbiddenException('No tienes permiso para administrar el bot');
    }
  }

  async status(): Promise<BotStatusResponse> {
    try {
      return await this.request('/status', 'GET');
    } catch (error) {
      if (error instanceof BotUnreachableError) return offlineStatus();
      throw error;
    }
  }

  async logout(): Promise<BotStatusResponse> {
    try {
      return await this.request('/logout', 'POST');
    } catch (error) {
      if (error instanceof BotUnreachableError) {
        throw new ServiceUnavailableException('El bot no está encendido');
      }
      throw error;
    }
  }

  private async request(
    path: string,
    method: 'GET' | 'POST',
  ): Promise<BotStatusResponse> {
    if (!this.key) {
      throw new ServiceUnavailableException(
        'Falta configurar BOT_API_KEY en el backend',
      );
    }

    let response: Response;
    try {
      response = await fetch(`${this.url}${path}`, {
        method,
        headers: { 'X-Bot-Key': this.key },
        signal: AbortSignal.timeout(BOT_TIMEOUT_MS),
      });
    } catch {
      throw new BotUnreachableError();
    }

    if (response.status === 401) {
      throw new BadGatewayException(
        'El bot rechazó la clave: BOT_API_KEY no coincide entre el backend y el bot',
      );
    }
    if (!response.ok) {
      throw new BadGatewayException('El bot respondió con un error');
    }
    return (await response.json()) as BotStatusResponse;
  }
}
