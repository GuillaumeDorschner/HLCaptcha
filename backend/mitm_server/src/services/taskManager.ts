import { promises } from 'dns';
import { Redis } from 'ioredis';
import { MongoClient, ObjectId } from 'mongodb';

interface data {
  project: any;
  taskId: any;
  lsfConfig: any;
}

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

  async taskAssigned(userId: string): Promise<data> {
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

    const data = {
      project: 1,
      taskId: 1,
      lsfConfig: lsfConfig,
    };

    return data;
  }

  async verifyTask(userId: string, annotation: JSON): Promise<data | { error: string }> {
    const data = await this.redis.hgetall(`user:${userId}`);
    const projectId = data.projectId;
    const taskId = data.taskId;
    const step = data.step;
    if (step === 'verify') {
      const mongoClient = await this.mongo.connect();
      const db = mongoClient.db('mydatabase');
      const tasksColl = db.collection('Tasks');
      const task = await tasksColl.findOne({ project: projectId, id: taskId });

      if (!task) {
        return { error: 'Task not found' };
      }
      const groundTruth = task.ground_truth;
      if (!groundTruth) {
        console.error('Ground truth not found');
        return { error: 'Ground truth not found' };
      }

      fetch(`http://${this.DOMAIN}:${this.CONSENSUS_ENGINE_PORT}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ groundTruth, annotation }),
      });
      // TODO: change score and the step of the user
      // this.mongo.saveAnnotation(userId, taskId, result);
    } else if (step === 'gt') {
      // TODO: save the result to the database
    }
    return this.taskAssigned(userId);
  }
}
