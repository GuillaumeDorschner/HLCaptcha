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

  /**
   * General Redis commands
   */
  async getAllCampaignIds(): Promise<string[]> {
    return await this.client.smembers('campaigns:all');
  }

  async getCampaignGTTasks(campaignId: string): Promise<string[]> {
    return await this.client.lrange(`campaign:${campaignId}:GT`, 0, -1);
  }

  async getCampaignNGTTasks(campaignId: string): Promise<string[]> {
    return await this.client.lrange(`campaign:${campaignId}:NGT`, 0, -1);
  }

  /**
   * User commands
   */
  async getUserStep(userId: string): Promise<string | null> {
    return await this.client.hget(`user:${userId}`, 'step');
  }

  async setUserStep(userId: string, step: string): Promise<void> {
    await this.client.hset(`user:${userId}`, 'step', step);
  }

  async getUserCampaign(userId: string): Promise<string | null> {
    return await this.client.hget(`user:${userId}`, 'campagne_en_cours');
  }

  async setUserCampaign(userId: string, campaignId: string): Promise<void> {
    await this.client.hset(`user:${userId}`, 'campagne_en_cours', campaignId);
  }

  async assignTaskToUser(userId: string, taskId: string): Promise<void> {
    await this.client.hset(`user:${userId}`, 'current_task', taskId);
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
