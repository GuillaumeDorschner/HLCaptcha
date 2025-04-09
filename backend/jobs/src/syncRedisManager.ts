import { Redis } from 'ioredis';
import { MongoClient } from 'mongodb';

async function createLSInMongoDB(): Promise<void> {
  try {
    const mongoClient = new MongoClient(
      `mongodb://${process.env.MONGO_ROOT_USER}:${process.env.MONGO_ROOT_PASSWORD}@localhost:27017`,
    );
    await mongoClient.connect();
    const db = mongoClient.db('mydatabase');
    const tasksColl = db.collection('Tasks');
    const projectNotFinishId = await tasksColl.distinct('project', {
      ground_truth: null,
    });

    const redisClient = new Redis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD,
    });

    const answerCurrentProjectRedis = await redisClient.scan(0, 'MATCH', 'project:*');
    const projectRedis = answerCurrentProjectRedis[1].map((project) => {
      return project.split(':')[1];
    });

    // Remove
    const projectNotFinishIdStrings = projectNotFinishId.map((id) => id.toString());
    const projectToRemove = projectRedis.filter((projectId) => !projectNotFinishIdStrings.includes(projectId));
    for (const projectId of projectToRemove) {
      await redisClient.del(`project:${projectId}`);
      console.log(`Project ${projectId} removed from Redis`);
    }

    // Add
    const projectToAdd = projectNotFinishId.filter((projectId) => projectRedis.includes(projectId));

    // tasks and gt
    for (const projectId of projectNotFinishId) {
      const tasks = await tasksColl.find({ project: projectId }).toArray();
      const tasksId = tasks.map((task) => task.id);
      const gtTasks = tasks.filter((task) => task.ground_truth !== null);
      const gtTasksId = gtTasks.map((task) => task.id);

      // Remove
      const tasksToRemoveDocs = tasks.filter((t) => !tasksId.includes(t.id));
      const taskIdsToRemove = tasksToRemoveDocs.map((t) => t.id);
      const taskObjectIdsToRemove = tasksToRemoveDocs.map((t) => t._id);
      if (taskIdsToRemove.length > 0) {
        await tasksColl.deleteMany({ _id: { $in: taskObjectIdsToRemove } });
        await redisClient.hdel(`project:${projectId}`, 'tasks', JSON.stringify(taskIdsToRemove));
        await redisClient.hdel(`project:${projectId}`, 'gt', JSON.stringify(taskIdsToRemove));
      }

      // Add
      await redisClient.hset(`project:${projectId}`, 'tasks', JSON.stringify(tasksId));
      await redisClient.hset(`project:${projectId}`, 'gt', JSON.stringify(gtTasksId));
    }

    console.log('test');
    let test = await redisClient.hgetall('user:234');
    // => { session: "...", step: "...", score: "42", ... }

    console.log(test);
  } catch (error) {
    throw error;
  }
}

export async function run(): Promise<void> {
  try {
    await createLSInMongoDB();
  } catch (error) {
    throw 'in syncRedisManager: ' + error;
  }
}
