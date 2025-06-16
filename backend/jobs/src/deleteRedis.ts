import { Redis } from 'ioredis';

async function resetDatabase(redisClient: Redis) {
  try {
    await redisClient.flushall(); // delete all 💣
    console.log(`Database dropped.`);

    redisClient.quit();
  } catch (error) {
    throw error;
  }
}

export async function run(redisClient: Redis): Promise<void> {
  try {
    await resetDatabase(redisClient);
  } catch (error) {
    throw new Error('in delete Redis: ' + error);
  }
}
