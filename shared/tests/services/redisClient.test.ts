import { RedisClient } from '../../src/index';
import { Redis } from 'ioredis';

jest.mock('ioredis', () => {
  // Create a minimal mock that resembles ioredis’ API you use
  const MockRedis = jest.fn().mockImplementation(() => ({
    quit: jest.fn().mockResolvedValue('OK'),
  }));
  return { Redis: MockRedis };
});

describe('RedisClient Singleton (TS)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // @ts-ignore - reset singleton for tests
    RedisClient.instance = null;
    process.env.REDIS_HOST = 'localhost';
    process.env.REDIS_PORT = '6379';
    process.env.REDIS_PASSWORD = 'password';
  });

  it('throws if REDIS_HOST missing', () => {
    delete process.env.REDIS_HOST;
    expect(() => RedisClient.getInstance()).toThrow(/REDIS_HOST/i);
  });

  it('throws if REDIS_PORT missing', () => {
    delete process.env.REDIS_PORT;
    expect(() => RedisClient.getInstance()).toThrow(/REDIS_PORT/i);
  });

  it('throws if REDIS_PORT invalid', () => {
    process.env.REDIS_PORT = 'not-a-number';
    expect(() => RedisClient.getInstance()).toThrow(/valid number/i);
  });

  it('throws if REDIS_PASSWORD missing', () => {
    delete process.env.REDIS_PASSWORD;
    expect(() => RedisClient.getInstance()).toThrow(/REDIS_PASSWORD/i);
  });

  it('creates only one Redis instance', () => {
    const client1 = RedisClient.getInstance();
    const client2 = RedisClient.getInstance();
    expect(client1).toBe(client2);
    expect(Redis as unknown as jest.Mock).toHaveBeenCalledTimes(1);
  });
});
