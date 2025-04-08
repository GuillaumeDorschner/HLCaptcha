import { Redis } from 'ioredis';
import { MongoClient, ObjectId } from 'mongodb';

export class TaskManager {
  private redis: Redis;
  private mongo: MongoClient;
  private CONSENSUS_ENGINE_PORT;
  private DOMAIN;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD,
    });

    this.mongo = new MongoClient(
      `mongodb://${process.env.MONGO_ROOT_USER}:${process.env.MONGO_ROOT_PASSWORD}@localhost:27017`,
    );

    this.CONSENSUS_ENGINE_PORT = process.env.CONSENSUS_ENGINE_PORT;
    this.DOMAIN = process.env.DOMAIN;
  }

  async assignTask(userId: string): Promise<{ campaignId: string; taskId: string } | { error: string }> {
    try {
      const step: string | null = await this.redis.getUserStep(userId);
      const campaignId: string | null = await this.redis.getUserCampaign(userId);

      let assignedCampaignId: string = '';
      let assignedTaskId: string = '';

      switch (step) {
        case null:
          if (campaignId != null) {
            throw new Error('User has campaign assigned but no step, this should not happen');
          }

          // pick random campaign
          const allCampaigns = await this.redis.getAllCampaignIds();
          const randomIndex = Math.floor(Math.random() * allCampaigns.length);
          const randomCampaignId = allCampaigns[randomIndex];
          assignedCampaignId = randomCampaignId;

          // assgin GT task from campaign
          const gtTasks = await this.redis.getCampaignGTTasks(randomCampaignId);
          const randomGTIndex = Math.floor(Math.random() * gtTasks.length);
          assignedTaskId = gtTasks[randomGTIndex];

          // TODO: check if campagn don't have ngt tasks
          // else remove campaign from list remove the user campagn
          // and recursively call assignTask

          // Save in Redis
          await this.redis.setUserCampaign(userId, assignedCampaignId);
          await this.redis.setUserStep(userId, 'verify');
          await this.redis.assignTaskToUser(userId, assignedTaskId);

          break;
        case 'verify':
        case 'annotation':
          if (campaignId == null) {
            throw new Error('User has no campaign assigned');
          }
          assignedCampaignId = campaignId;

          const taskList =
            step === 'verify'
              ? await this.redis.getCampaignGTTasks(assignedCampaignId)
              : await this.redis.getCampaignNGTTasks(assignedCampaignId);

          // TODO: check if campagn don't have ngt tasks
          // else remove campaign from list remove the user campagn
          // and recursively call assignTask

          assignedTaskId = taskList[Math.floor(Math.random() * taskList.length)];

          break;

        default:
          throw new Error('Invalid step');
      }

      return { campaignId: assignedCampaignId, taskId: assignedTaskId };
    } catch (error) {
      console.error('Error assigning task:', error);
      return { error: `Error assigning task: ${error}` };
    }
  }

  async verifyTask(
    userId: string,
    taskId: string,
    result: JSON,
  ): Promise<{ campaignId: string; taskId: string } | { error: string }> {
    fetch(`http://${this.DOMAIN}:${this.CONSENSUS_ENGINE_PORT}/verify`, {
      // TODO: do
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, taskId, result }),
    });

    // this.mongo.saveAnnotation(userId, taskId, result);
    return this.assignTask(userId);
  }
}
