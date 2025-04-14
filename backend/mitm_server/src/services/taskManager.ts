import { Redis } from 'ioredis';
import { MongoClient, ObjectId } from 'mongodb';
import { TaskAssigned, CaptchaComplete } from 'shared';

export class TaskManager {
  private redis: Redis;
  private mongo: MongoClient;
  private CONSENSUS_ENGINE_PORT;
  private DOMAIN;
  private dbName;

  constructor() {
    this.dbName = process.env.MONGO_DB_NAME;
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

  async taskAssigned(userId: string): Promise<TaskAssigned | CaptchaComplete | { error: string }> {
    const redisData = await this.redis.hgetall(`user:${userId}`);
    const mongoClient = await this.mongo.connect();
    const db = mongoClient.db(this.dbName);
    const projectsColl = db.collection('Projects');
    const tasksColl = db.collection('Tasks');
    let step = redisData.step;
    if (!step || step === '') {
      step = 'verify';
    }

    let currentProjectId = redisData.current_project;
    let currentTaskId;
    let allIdTask;

    // no user
    if (Object.keys(redisData).length === 0) {
      currentProjectId = await this.redis.srandmember('projects');
      if (!currentProjectId) throw new Error('No projects available');

      await this.redis.hset(`user:${userId}`, {
        id: userId,
        score: '50',
        step: 'verify',
        current_project: currentProjectId,
      });
    }

    let projectRedis = await this.redis.hgetall(`projects:${currentProjectId}`);
    const gtList = JSON.parse(projectRedis.gt || '[]');
    const taskList = JSON.parse(projectRedis.tasks || '[]');
    if (step === 'verify' && gtList.length <= 0) {
      await this.redis.hset(`user:${userId}`, 'step', 'gt');
      step = 'gt';
    }
    if (step === 'gt' && taskList.length <= 0) {
      await this.redis.hset(`user:${userId}`, 'step', '');
      step = '';

      const answer: CaptchaComplete = {
        status: 'done',
      };
      return answer;
    }

    if (step === 'verify') {
      allIdTask = gtList;
    } else if (step === 'gt') {
      allIdTask = gtList;
    }
    currentTaskId = allIdTask[Math.floor(Math.random() * allIdTask.length)];

    const project = await projectsColl.findOne({ id: Number(currentProjectId) });
    const task = await tasksColl.findOne({ project: Number(currentProjectId), id: Number(currentTaskId) });

    const lsfConfig = {
      config: project?.label_config,
      description: project?.description,
      interfaces: [
        'panel',
        'update',
        'submit',
        'controls',
        'infobar',
        'topbar',
        'instruction',
        'side-column',
        'ground-truth',
        'auto-annotation',
        'edit-history',
      ],
      task: {
        annotations: [
          {
            result: [],
          },
        ],
        predictions: [],
        id: 1,
        data: JSON.stringify({
          image: `http://localhost:8080/${task?.data.image}`, // TODO: make a geneal approach to redrect to the labelstudio and make other than the images
        }),
      },
    };

    const data: TaskAssigned = {
      project: String(project?.id),
      taskId: String(task?.id),
      lsfConfig: lsfConfig,
    };

    return data;
  }

  async verifyTask(userId: string, data: any): Promise<TaskAssigned | CaptchaComplete | { error: string }> {
    try {
      const redisData = await this.redis.hgetall(`user:${userId}`);
      console.log(userId);
      const redisProject = await this.redis.hgetall(`project:${redisData.projectId}`);
      const annotation = data.data;
      const score = redisData.score;
      const projectId = redisData.projectId;
      const taskId = redisData.taskId;
      const step = redisData.step;
      const mongoClient = await this.mongo.connect();
      const db = mongoClient.db(this.dbName);
      const tasksColl = db.collection('Tasks');

      console.log(step);
      if (step === 'verify') {
        if (redisProject.gt.length > 0) {
          const task = await tasksColl.findOne({ project: projectId, id: taskId });

          if (!task) {
            return { error: 'Task not found' };
          }
          const groundTruth = task.ground_truth;
          if (!groundTruth) {
            console.error('Ground truth not found');
            return { error: 'Ground truth not found' };
          }

          // TODO: test the consensus response
          const consensusEngineData: any = await fetch(`http://${this.DOMAIN}:${this.CONSENSUS_ENGINE_PORT}/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ groundTruth, annotation }),
          });

          if (consensusEngineData.status === 'error') {
            console.error('Error in consensus engine:', consensusEngineData.status);
            return { error: 'Error in consensus engine' };
          }

          if (consensusEngineData.answer) {
            if (Number(score) < 100) {
              await this.redis.hincrby(`user:${userId}`, 'score', 10);
            }
            await this.redis.hset(`user:${userId}`, 'step', 'gt');
          } else {
            await this.redis.hincrby(`user:${userId}`, 'score', -10);
          }
        } else {
          if (Number(score) > 40) {
            await tasksColl.updateOne({ project: projectId, id: taskId }, { $push: { annotations: annotation } });
          }
          await this.redis.hset(`user:${userId}`, 'step', 'gt');
        }

        return this.taskAssigned(userId);
      } else if (step === 'gt') {
        if (Number(score) > 40) {
          tasksColl.updateOne({ project: projectId, id: taskId }, { $push: { annotations: annotation } });
        }

        await this.redis.hset(`user:${userId}`, 'step', '');

        const answer: CaptchaComplete = {
          status: 'done',
        };
        return answer;
      } else {
        const answer: CaptchaComplete = {
          status: 'error',
          message: 'Invalid step',
        };
        return answer;
      }
    } catch (error) {
      console.error('Error in verifyTask:', error);
      return { error: 'Internal server error' };
    }
  }
}
