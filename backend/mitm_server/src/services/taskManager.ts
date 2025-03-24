import { RedisHandler } from './redisHandler';
import { MongoHandler } from './MongoHandler';

export class TaskManager {
  private redis: RedisHandler;
  private mongo: MongoHandler;

  constructor(redis: RedisHandler, mongo: MongoHandler) {
    this.redis = redis;
    this.mongo = mongo;
  }

  async assignTask(userId: string): Promise<{ campaignId: string; taskId: string } | { error: string }> {
    try {
      const step: string | null = await this.redis.getUserStep(userId);
      const campaignId: string | null = await this.redis.getUserCampaign(userId);

      let assignedCampaignId: string = '';
      let assignedTaskId: string = '';

      switch (step) {
        case null:
          if (campaignId == null) {
            const ansCampaignId: string = this.getRandomCampaign();
            // TODO: assign random campaign to user
            const ansTaskId = this.getRandomTask(ansCampaignId);
          }
          break;

        case 'verfiy':
          if (campaignId == null) {
            throw new Error('User has no campaign assigned');
          }
          assignedCampaignId = campaignId;
          assignedTaskId = this.getRandomTask(campaignId); // TODO: get task from campaign
          break;
        case 'annotation':
          if (campaignId == null) {
            throw new Error('User has no campaign assigned');
          }
          assignedCampaignId = campaignId;
          assignedTaskId = this.getRandomTask(campaignId);
          break;
        default:
          throw new Error('Invalid step');
          break;
      }

      return Promise.resolve({ campaignId: assignedCampaignId, taskId: assignedTaskId });
    } catch (error) {
      console.error('Error assigning task:', error);
      return Promise.resolve({ error: `Error assigning task: ${error}` });
    }
  }

  private getRandomCampaign(): string {
    return `camp-${Math.floor(Math.random() * 10)}`;
  }

  private getRandomTask(campaignId: string): string {
    return `${campaignId}-task-${Math.floor(Math.random() * 100)}`;
  }
}
