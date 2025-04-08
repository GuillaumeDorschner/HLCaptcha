import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';
import { Redis } from 'ioredis';
import { MongoClient, ObjectId } from 'mongodb';

async function createLSInMongoDB(): Promise<void> {
  try {
    const mongoClient = new MongoClient(
      `mongodb://${process.env.MONGO_ROOT_USER}:${process.env.MONGO_ROOT_PASSWORD}@localhost:27017`,
    );
    await mongoClient.connect();
    const db = mongoClient.db('mydatabase');
    const projectsColl = db.collection('Projects');
    const tasksColl = db.collection('Tasks');

    const projectNotFinish = await tasksColl.distinct('project', {
      ground_truth: null,
    });

    console.log(projectNotFinish);

    const redisClient = new Redis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD,
    });

    const currentProjectRedis = await redisClient.scan();
    const answer = await redisClient.get('mykey');
    console.log(`Redis Client: ${answer}`);
  } catch (error) {
    throw error;
  }
}

export async function run(): Promise<void> {
  try {
    await createLSInMongoDB();
  } catch (error) {
    throw 'in syncRedisManager: ' + error;
  }
}
