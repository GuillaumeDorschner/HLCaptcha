import { Redis } from 'ioredis';
import { DatabaseClient } from 'shared';

const thresholdBeforeVerify = parseInt(process.env.JOBS_THRESHOLD_BEFORE_GT || '') || 50;
const timeout = 1000 * 60;

async function createGT(redisClient: Redis, databaseClient: DatabaseClient): Promise<void> {
  try {
    const databaseTasks = await databaseClient.findReadyGTTasks('tasks', thresholdBeforeVerify);

    console.log(`Tasks to groundTrusth: ${databaseTasks.length}`);

    for (const task of databaseTasks) {
      const taskObjectId = task._id;
      const annotations = task.annotations;

      // TODO: check the type of data
      const resultGroundTrust = fetch(
        `http://${process.env.CONSENSUS_ENGINE_HOST}/api/${process.env.CONSENSUS_ENGINE_VERSION}/objectDetection/gt`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            annotations,
          }),
        },
      );

      await databaseClient.insertOneGroundTrust('tasks', taskObjectId, resultGroundTrust);
      console.log(`Ground Trust created for task: ${taskObjectId}`);
    }
  } catch (error) {
    throw error;
  }
}

export async function run(redisClient: Redis, databaseClient: DatabaseClient): Promise<void> {
  try {
    await createGT(redisClient, databaseClient);
  } catch (error) {
    throw 'in grounthTruthManager ' + error;
  }
}
