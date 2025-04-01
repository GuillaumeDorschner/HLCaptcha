import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';

async function createLSInMongoDB(): Promise<void> {
  try {
  } catch (error) {
    throw new Error('Error creating LS in MongoDB: ' + error);
  }
}

(async function main(): Promise<void> {
  try {
    await createLSInMongoDB();
  } catch (error) {
    console.error(error);
  }
})();
