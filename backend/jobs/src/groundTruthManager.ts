import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';
import { MongoClient, ObjectId } from 'mongodb';

const thresholdBeforeVerify = parseInt(process.env.JOBS_THRESHOLD_BEFORE_GT || '') || 50;
const timeout = 1000 * 60;

console.log('Threshold before verify:', thresholdBeforeVerify);

async function createGT(): Promise<void> {
  try {
    const client = new MongoClient(
      `mongodb://${process.env.MONGO_ROOT_USER}:${process.env.MONGO_ROOT_PASSWORD}@localhost:27017`,
    );
    await client.connect();
    const db = client.db('mydatabase');
    const tasksColl = db.collection('Tasks');

    const mongoTasks = await tasksColl
      .find({
        groundTruth: null,
        [`annotations.${thresholdBeforeVerify - 1}`]: { $exists: true },
      })
      .toArray();

    console.log(`Tasks to groundTrusth: ${mongoTasks.length}`);

    for (const task of mongoTasks) {
      const taskObjectId = task._id;
      const annotations = task.annotations;

      // TODO: check the type of data
      const resultGroundTrust = fetch(
        `http://${process.env.DOMAIN}/api/${process.env.CONSENSUS_ENGINE_VERSION}/objectDetection/gt`,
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

      await tasksColl.insertOne({
        _id: taskObjectId,
        groundTruth: {
          resultGroundTrust,
        },
      });
      console.log(`Ground Trust created for task: ${taskObjectId}`);
    }

    await client.close();
  } catch (error) {
    throw error;
  }
}

export async function run(): Promise<void> {
  try {
    await createGT();
  } catch (error) {
    throw 'in grounthTruthManager ' + error;
  }
}
