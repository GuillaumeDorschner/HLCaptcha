import { Redis } from 'ioredis';
import { DatabaseClient } from 'shared';

const thresholdBeforeVerify = parseInt(process.env.JOBS_THRESHOLD_BEFORE_GT || '') || 50;
const timeout = 1000 * 60;

async function createGT(redisClient: Redis, databaseClient: DatabaseClient): Promise<void> {
  try {
    const databaseTasks = await databaseClient.findReadyGTTasks('tasks', thresholdBeforeVerify);

    for (const task of databaseTasks) {
      const taskObjectId = task._id;
      const annotations = task.annotations;

      console.log(annotations);

      // TODO: check the type of data
      const resultGroundTrust = await fetch(
        `http://${process.env.DOMAIN}/api/consensus/${process.env.CONSENSUS_ENGINE_VERSION}/objectDetection/gt`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            data: annotations,
          }),
        },
      );

      console.log(resultGroundTrust);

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
