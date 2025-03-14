import { Redis } from 'ioredis';

export class RedisHandler {
  private client: Redis;

  constructor() {
    this.client = new Redis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD,
    });
  }

  getRedis(): Redis {
    return this.client;
  }

  async setUserStep(userId: string, step: string): Promise<void> {
    await this.client.hset(`user:${userId}`, 'step', step);
  }

  async getUserStep(userId: string): Promise<string | null> {
    return await this.client.hget(`user:${userId}`, 'step');
  }

  async getUserCampaign(userId: string): Promise<string | null> {
    return await this.client.hget(`user:${userId}`, 'campagne_en_cours');
  }

  async assignRandomCampaign(userId: string, campagneId: string): Promise<void> {
    await this.client.hset(`user:${userId}`, 'campagne_en_cours', campagneId);
  }

  async removeUser(userId: string): Promise<void> {
    await this.client.del(`user:${userId}`);
  }

  // --- Health check ---
  async healthCheck(): Promise<boolean> {
    try {
      const pong = await this.client.ping();
      return pong == 'PONG';
    } catch (error) {
      console.error('Redis Health Check failed');
      return false;
    }
  }
}
