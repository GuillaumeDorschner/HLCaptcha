import { Redis } from 'ioredis';
import { MongoClient } from 'mongodb';

async function createLSInMongoDB(): Promise<void> {
  try {
    const mongoClient = new MongoClient(
      `mongodb://${process.env.MONGO_INITDB_ROOT_USERNAME}:${process.env.MONGO_INITDB_ROOT_PASSWORD}@${process.env.DOMAIN}:${process.env.MONGO_PORT}`,
    );
    await mongoClient.connect();
    const db = mongoClient.db(process.env.MONGO_INITDB_DATABASE);
    const tasksColl = db.collection('Tasks');
    const projectNotFinishId = await tasksColl.distinct('project', {
      ground_truth: null,
    });

    const redisClient = new Redis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD,
    });

    const answerCurrentProjectRedis = await redisClient.scan(0, 'MATCH', 'projects:*');
    const projectRedis = answerCurrentProjectRedis[1].map((project) => {
      return project.split(':')[1];
    });

    // Remove
    const projectNotFinishIdStrings = projectNotFinishId.map((id) => id.toString());
    const projectToRemove = projectRedis.filter((projectId) => !projectNotFinishIdStrings.includes(projectId));
    for (const projectId of projectToRemove) {
      await redisClient.del(`projects:${projectId}`);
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
        await redisClient.hdel(`projects:${projectId}`, 'tasks', JSON.stringify(taskIdsToRemove));
        await redisClient.hdel(`projects:${projectId}`, 'gt', JSON.stringify(taskIdsToRemove));
      }

      // Add
      await redisClient.hset(`projects:${projectId}`, 'tasks', JSON.stringify(tasksId));
      await redisClient.hset(`projects:${projectId}`, 'gt', JSON.stringify(gtTasksId));

      // TODO: add console log info
    }

    // Update list of projects
    await redisClient.del('projects'); // optional: clean old set
    for (const projectId of projectNotFinishIdStrings) {
      await redisClient.sadd('projects', projectId);
    }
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
