import {
  BadGatewayException,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.schema.js';
import { BotService } from './bot.service.js';

const KEY = 'k'.repeat(40);

function makeService(values: Partial<Record<keyof Env, unknown>> = {}) {
  const env: Partial<Record<keyof Env, unknown>> = {
    BOT_URL: 'http://bot.local/',
    BOT_API_KEY: KEY,
    BOT_ADMIN_PHONES: '',
    ...values,
  };
  const config = {
    get: (key: keyof Env) => env[key],
  } as unknown as ConfigService<Env, true>;
  return new BotService(config);
}

const connected = {
  status: 'connected',
  qr: null,
  phone: '51987654321',
  name: 'Bot',
  updatedAt: '2026-11-23T10:00:00.000Z',
};

describe('BotService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lets any user manage the bot when no admins are configured', () => {
    expect(() =>
      makeService().assertAdmin({ phone: '51900000000' }),
    ).not.toThrow();
  });

  it('only lets the configured admins manage the bot', () => {
    const service = makeService({
      BOT_ADMIN_PHONES: '51 987 654 321, 51911111111',
    });
    expect(() => service.assertAdmin({ phone: '51987654321' })).not.toThrow();
    expect(() => service.assertAdmin({ phone: '51900000000' })).toThrow(
      ForbiddenException,
    );
  });

  it('asks the bot for its status with the bot key', async () => {
    const fetchMock = vi.fn(async () => Response.json(connected));
    vi.stubGlobal('fetch', fetchMock);

    await expect(makeService().status()).resolves.toEqual(connected);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://bot.local/status',
      expect.objectContaining({
        method: 'GET',
        headers: { 'X-Bot-Key': KEY },
      }),
    );
  });

  it('reports offline when the bot is not running', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      }),
    );

    await expect(makeService().status()).resolves.toMatchObject({
      status: 'offline',
      qr: null,
    });
    await expect(makeService().logout()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('explains when the keys do not match', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 401 })),
    );
    await expect(makeService().status()).rejects.toThrow(BadGatewayException);
  });

  it('requires the bot key to be configured', async () => {
    await expect(
      makeService({ BOT_API_KEY: undefined }).status(),
    ).rejects.toThrow(ServiceUnavailableException);
  });
});
