import { Redis } from 'ioredis';

export class RedisClient {
  private static instance: Redis | null = null;

  private constructor() {}

  public static getInstance(): Redis {
    if (!RedisClient.instance) {
      if (!process.env.REDIS_HOST) {
        throw new Error('REDIS_HOST environment variable is not set');
      }
      if (!process.env.REDIS_PORT) {
        throw new Error('REDIS_PORT environment variable is not set');
      }
      if (isNaN(parseInt(process.env.REDIS_PORT))) {
        throw new Error('REDIS_PORT must be a valid number');
      }
      if (!process.env.REDIS_PASSWORD) {
        throw new Error('REDIS_PASSWORD environment variable is not set');
      }

      RedisClient.instance = new Redis({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD || undefined,
      });
    }
    return RedisClient.instance;
  }

  public static async close(): Promise<void> {
    if (RedisClient.instance) {
      await RedisClient.instance.quit();
      RedisClient.instance = null;
    }
  }
}
