import { Redis } from 'ioredis';
import { MongoClient, ObjectId } from 'mongodb';
import { WSServerToClient, TaskAssignedMessage, TaskAssigned, CaptchaCompleteMessage, CaptchaComplete } from 'shared';

export class TaskManager {
  private redis: Redis;
  private mongo: MongoClient;
  private CONSENSUS_ENGINE_PORT;
  private DOMAIN;
  private dbName;

  constructor() {
    this.dbName = process.env.MONGO_INITDB_DATABASE;
    this.redis = new Redis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD,
    });

    this.mongo = new MongoClient(
      `mongodb://${process.env.MONGO_INITDB_ROOT_USERNAME}:${process.env.MONGO_INITDB_ROOT_PASSWORD}@localhost:27017`,
    );

    this.CONSENSUS_ENGINE_PORT = process.env.CONSENSUS_ENGINE_PORT;
    this.DOMAIN = process.env.DOMAIN;
  }

  async taskAssigned(userId: string): Promise<WSServerToClient | { error: string }> {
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
      // Select a random project for new user
      const randomProjectId = await this.redis.srandmember('projects');
      if (!randomProjectId) {
        throw new Error('No projects available in the system');
      }
      currentProjectId = randomProjectId;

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

      const final: CaptchaCompleteMessage = {
        event: 'captcha_complete',
        data: answer,
      };
      return final;
    }

    if (step === 'verify') {
      allIdTask = gtList;
    } else if (step === 'gt') {
      allIdTask = taskList;
      if (gtList.length <= 0 && taskList.length > 0) {
        currentTaskId = taskList[0];
      }
    }

    if (!currentTaskId) {
      currentTaskId = allIdTask[Math.floor(Math.random() * allIdTask.length)];
    }
    await this.redis.hset(`user:${userId}`, 'current_task', currentTaskId);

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
          image: `http://localhost:8080${task?.data.image}`, // TODO: make a geneal approach to redrect to the labelstudio and make other than the images
        }),
      },
    };

    const data: TaskAssigned = {
      project: String(project?.id),
      taskId: String(task?.id),
      lsfConfig: lsfConfig,
    };

    const final: TaskAssignedMessage = {
      event: 'task_assigned',
      data: data,
    };

    return final;
  }

  async verifyTask(userId: string, data: any): Promise<WSServerToClient | { error: string }> {
    try {
      const redisData = await this.redis.hgetall(`user:${userId}`);
      const redisProject = await this.redis.hgetall(`project:${redisData.projectId}`);
      const annotation = data.data;
      const projectIdSend = data.project;
      const taskIdSend = data.taskId;
      const score = redisData.score;
      const projectId = redisData.current_project;
      const taskId = redisData.current_task;
      const step = redisData.step;
      const mongoClient = await this.mongo.connect();
      const db = mongoClient.db(this.dbName);
      const tasksColl = db.collection('Tasks');
      console.log('Redis data:', redisData);
      console.log('data:', data);
      // console.log('annotation:', annotation);
      console.log('projectIdSend:', projectIdSend);
      console.log('taskIdSend:', taskIdSend);
      console.log('projectId:', projectId);
      console.log('taskId:', taskId);

      if (!projectId || !taskId) {
        return { error: 'Project ID or Task ID not found' };
      }

      if (projectIdSend !== Number(projectId)) {
        return { error: 'Project ID does not match' };
      }
      if (taskIdSend !== Number(taskId)) {
        return { error: 'Task ID does not match' };
      }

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
            const data = {
              created_username: userId,
              started_at: new Date().toISOString(),
              result: annotation,
              project: String(projectId),
            };
            await tasksColl.updateOne({ project: Number(projectId), id: Number(taskId) }, {
              $push: { annotations: data },
            } as any);
          }
          await this.redis.hset(`user:${userId}`, 'step', 'gt');
        }

        return this.taskAssigned(userId);
      } else if (step === 'gt') {
        if (Number(score) > 40) {
          const data = {
            created_username: userId,
            started_at: new Date().toISOString(),
            result: annotation,
            project: String(projectId),
          };
          await tasksColl.updateOne({ project: Number(projectId), id: Number(taskId) }, {
            $push: { annotations: data },
          } as any);
        }

        await this.redis.hset(`user:${userId}`, 'step', '');

        const answer: CaptchaComplete = {
          status: 'done',
        };

        const final: CaptchaCompleteMessage = {
          event: 'captcha_complete',
          data: answer,
        };
        return final;
      } else {
        const answer: CaptchaComplete = {
          status: 'error',
          message: 'Invalid step',
        };
        const final: CaptchaCompleteMessage = {
          event: 'captcha_complete',
          data: answer,
        };
        return final;
      }
    } catch (error) {
      console.error('Error in verifyTask:', error);
      return { error: 'Internal server error' };
    }
  }
}
