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

      // TODO: check the type of data
      const reponse = await fetch(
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

      if (!reponse.ok) {
        console.error('Error fetching ground truth from server:', reponse.statusText);
        continue;
      }

      const payload = await reponse.json();
      if (!payload) {
        console.error('Invalid response from ground truth service:', payload);
        continue;
      }

      const status = payload.status;

      let groundTruthResult = payload.result;
      if (typeof groundTruthResult === 'string') {
        groundTruthResult = JSON.parse(groundTruthResult);
      }

      if (status! == 'success') {
        console.log(groundTruthResult);
        await databaseClient.insertOneGroundTrust('tasks', taskObjectId, groundTruthResult);
        console.log(`Ground Trust created for task: ${taskObjectId}`);
      } else {
        console.error('could not create a gt for task: ' + taskObjectId + 'will retry later');
      }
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
