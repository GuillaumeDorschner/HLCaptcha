import type { Redis } from 'ioredis';

async function resetDatabase(redisClient: Redis): Promise<'OK'> {
  // Use ASYNC to avoid blocking Redis on large datasets.
  const res = await redisClient.flushall('ASYNC');
  return res as 'OK';
}

export async function run(redisClient: Redis): Promise<void> {
  try {
    await resetDatabase(redisClient);
  } catch (error) {
    // keep a catch here to add context; not "useless" because we enrich the error
    const enrichedError = new Error('delete Redis failed');
    (enrichedError as any).cause = error;
    throw enrichedError;
  }
}
