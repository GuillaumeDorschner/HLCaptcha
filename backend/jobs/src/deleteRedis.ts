import { Redis } from 'ioredis';

async function resetDatabase() {
  try {
    const redisClient = new Redis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD,
    });

    await redisClient.flushall(); // delete all 💣
    console.log(`Database dropped.`);

    redisClient.quit();
  } catch (error) {
    throw error;
  }
}

export async function run(): Promise<void> {
  try {
    await resetDatabase();
  } catch (error) {
    throw new Error('in delete Redis: ' + error);
  }
}
