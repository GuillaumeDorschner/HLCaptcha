import { MongoClient } from 'mongodb';

const thresholdBeforeVerify = parseInt(process.env.JOBS_THRESHOLD_BEFORE_GT || '') || 50;
const timeout = 1000 * 60;

async function createGT(): Promise<void> {
  try {
    const client = new MongoClient(
      `mongodb://${process.env.MONGO_INITDB_ROOT_USERNAME}:${process.env.MONGO_INITDB_ROOT_PASSWORD}@${process.env.MONGO_HOST}:${process.env.MONGO_PORT}`,
    );
    await client.connect();
    const db = client.db(process.env.MONGO_INITDB_DATABASE);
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
