import { RedisHandler } from './redisHandler';
import { MongoHandler } from './MongoHandler';

export class TaskManager {
  private redis: RedisHandler;
  private mongo: MongoHandler;

  constructor(redis: RedisHandler, mongo: MongoHandler) {
    this.redis = redis;
    this.mongo = mongo;
  }

  async assignTask(userId: string): Promise<{ taskId: string; campaignId: string }> {
    let campaignId = await this.redis.getUserCampaign(userId);
    if (!campaignId) {
      campaignId = this.getRandomCampaign();
      await this.redis.assignRandomCampaign(userId, campaignId);
    }

    const taskId = this.getRandomTask(campaignId);
    await this.redis.setUserStep(userId, 'in_progress');

    return { taskId, campaignId };
  }

  private getRandomCampaign(): string {
    return `camp-${Math.floor(Math.random() * 10)}`;
  }

  private getRandomTask(campaignId: string): string {
    return `${campaignId}-task-${Math.floor(Math.random() * 100)}`;
  }
}
