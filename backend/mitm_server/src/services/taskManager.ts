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

  async taskAssigned(userId: string): Promise<TaskAssigned> {
    const redisData = await this.redis.hgetall(`user:${userId}`);

    if (Object.keys(redisData).length === 0) {
      const randIdProject = await this.redis.srandmember('projects');
      console.log(randIdProject);
      const randIdTask = await this.redis.hget(`projects:${randIdProject}`, 'tasks');
      console.log(randIdTask);
      //   await this.redis.hset(`user:${userId}`, {
      //     id: userId,
      //     score: '50',
      //     step: 'verify',
      //     current_project: randIdProject,
      //     current_task: currentTaskId,
      //   });
    }

    // const annotation = data.data;
    // console.log(annotation);
    // const score = redisData.score;
    // const projectId = redisData.projectId;
    // const taskId = redisData.taskId;
    // const step = redisData.step;
    // const mongoClient = await this.mongo.connect();
    // const db = mongoClient.db(this.dbName);
    // const tasksColl = db.collection('Tasks');
    const lsfConfig = {
      config: `
        <View>
          <Image name="img" value="$image"></Image>
          <RectangleLabels name="tag" toName="img" fillOpacity="0.5" strokeWidth="5">
            <Label value="cat"></Label>
            <Label value="dogs" background="blue"></Label>
          </RectangleLabels>
        </View>
      `,
      description: 'descrition',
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
          image:
            'https://images.pexels.com/photos/2071882/pexels-photo-2071882.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500',
        }),
      },
    };

    const data: TaskAssigned = {
      project: '1',
      taskId: '1',
      lsfConfig: lsfConfig,
    };
    // TODO: redis set step and projectId taskId

    return data;
  }

  async verifyTask(userId: string, data: any): Promise<TaskAssigned | CaptchaComplete | { error: string }> {
    try {
      const redisData = await this.redis.hgetall(`user:${userId}`);
      const redisProject = await this.redis.hgetall(`project:${redisData.projectId}`);
      const annotation = data.data;
      console.log(annotation);
      const score = redisData.score;
      const projectId = redisData.projectId;
      const taskId = redisData.taskId;
      const step = redisData.step;
      const mongoClient = await this.mongo.connect();
      const db = mongoClient.db(this.dbName);
      const tasksColl = db.collection('Tasks');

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
