import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';

async function createLSInMongoDB(): Promise<void> {
  try {
    console.log('TODO');
  } catch (error) {
    throw new Error('Error creating LS in MongoDB: ' + error);
  }
}

export async function run(): Promise<void> {
  try {
    await createLSInMongoDB();
  } catch (error) {
    throw new Error('Error running syncRedisManager: ' + error);
  }
}
