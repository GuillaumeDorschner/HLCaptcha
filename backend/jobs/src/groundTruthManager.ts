import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';

async function createGT(): Promise<void> {
  try {
    console.log('TODO');
  } catch (error) {
    throw new Error('Error creating the Ground Trust: ' + error);
  }
}

export async function run(): Promise<void> {
  try {
    await createGT();
    console.log('Ground Trust created successfully');
  } catch (error) {
    throw new Error('Error running Ground Trust Manager: ' + error);
  }
}
