import { REDIS, MONGO, CONSENSUS, DOMAIN } from '../config';
import { RedisClient, DatabaseFactory, DatabaseClient } from 'shared';
import { MongoClient, ObjectId } from 'mongodb';
import { WSServerToClient, TaskAssignedMessage, TaskAssigned, CaptchaCompleteMessage, CaptchaComplete } from 'shared';

export class TaskManager {
  private redis = RedisClient.getInstance();
  private db: DatabaseClient;
  private DOMAIN: string;
  private consensusHost: string;
  private consensusPort: number;
  private consensusVersion: string;

  private constructor(dbClient: DatabaseClient) {
    this.db = dbClient;
    this.DOMAIN = CONSENSUS.host;
    this.consensusHost = CONSENSUS.host;
    this.consensusPort = CONSENSUS.port;
    this.consensusVersion = CONSENSUS.version;
  }

  public static async build(): Promise<TaskManager> {
    const dbClient = await DatabaseFactory.createClient();
    return new TaskManager(dbClient);
  }

  async taskAssigned(userId: string): Promise<WSServerToClient | { error: string }> {
    const redisData = await this.redis.hgetall(`user:${userId}`);
    let step = redisData.step;
    if (!step || step === '') {
      step = 'verify';
      await this.redis.hset(`user:${userId}`, {
        step: 'verify',
      });
    }

    let currentProjectId = redisData.current_project;
    let currentTaskId;
    let allIdTask;

    // no user
    if (Object.keys(redisData).length === 0) {
      // Select a random project for new user
      const randomProjectId = await this.redis.srandmember('projects');
      if (!randomProjectId) {
        // No projects available in the system
        const answer: CaptchaComplete = {
          status: 'done',
        };
        const final: CaptchaCompleteMessage = {
          event: 'captcha_complete',
          data: answer,
        };
        console.log('No projects available in the system');
        return final;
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
    const project = await this.db.findOneProject('projects', Number(currentProjectId));
    const task = await this.db.findOneTask('tasks', Number(currentProjectId), Number(currentTaskId));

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
          image: `http://${DOMAIN}${task?.data.image}`, // TODO: make a geneal approach to redrect to the labelstudio and make other than the images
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
      const redisProject = await this.redis.hgetall(`projects:${redisData.current_project}`);
      const annotations = data.data;
      const projectIdSend = data.project;
      const taskIdSend = data.taskId;
      const score = redisData.score;
      const projectId = redisData.current_project;
      const taskId = redisData.current_task;
      const step = redisData.step;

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
          const task = await this.db.findOneTask('tasks', Number(projectId), Number(taskId));

          if (!task) {
            return { error: 'Task not found' };
          }
          const groundTruth = task.ground_truth;
          if (!groundTruth) {
            console.error('Ground truth not found');
            return { error: 'Ground truth not found' };
          }

          const reformatAnnotations = {
            result: annotations,
          };

          const labelingType = 'objectDetection';
          // TODO: test the consensus response
          // TODO: make https vs http auto
          // TODO: make detect the type of data
          const reponse: any = await fetch(
            `http://${this.DOMAIN}/api/consensus/${this.consensusVersion}/${labelingType}/verify`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ groundTruth, annotations: reformatAnnotations }),
            },
          );

          const consensusEngineData = await reponse.json();
          console.log(consensusEngineData);

          if (consensusEngineData.status === 'failed') {
            console.error('Error in consensus engine:', consensusEngineData.status);
            return this.taskAssigned(userId);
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
              result: annotations,
              project: String(projectId),
            };
            await this.db.updateOneTask('tasks', Number(projectId), Number(taskId), data);
          }
          await this.redis.hset(`user:${userId}`, 'step', 'gt');
        }

        return this.taskAssigned(userId);
      } else if (step === 'gt') {
        if (Number(score) > 40) {
          const data = {
            created_username: userId,
            started_at: new Date().toISOString(),
            result: annotations,
            project: String(projectId),
          };
          await this.db.updateOneTask('tasks', Number(projectId), Number(taskId), data);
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
