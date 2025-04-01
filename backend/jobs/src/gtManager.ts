import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';

async function createGT(): Promise<void> {
  try {
  } catch (error) {
    throw new Error('Error creating the Ground Trust: ' + error);
  }
}

(async function main(): Promise<void> {
  try {
    await createGT();
    console.log('Ground Trust created successfully');
  } catch (error) {
    console.error(error);
  }
})();
