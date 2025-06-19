import { Redis } from 'ioredis';
import { DatabaseClient } from 'shared';

async function createLSInMongoDB(redisClient: Redis, databaseClient: DatabaseClient): Promise<void> {
  try {
    const projectNotFinishId = await databaseClient.notFinishProjectId('tasks');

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
      const tasks = await databaseClient.findTasksByProject('tasks', projectId);
      const tasksId = tasks.map((task) => task.id);
      const gtTasks = tasks.filter((task) => task.ground_truth !== null);
      const gtTasksId = gtTasks.map((task) => task.id);

      // Remove
      const tasksToRemoveDocs = tasks.filter((t) => !tasksId.includes(t.id));
      const taskIdsToRemove = tasksToRemoveDocs.map((t) => t.id);
      const taskObjectIdsToRemove = tasksToRemoveDocs.map((t) => t._id);
      if (taskIdsToRemove.length > 0) {
        await databaseClient.deleteManyTaskObjectId('tasks', taskObjectIdsToRemove);
        await redisClient.hdel(`projects:${projectId}`, 'tasks', JSON.stringify(taskIdsToRemove));
        await redisClient.hdel(`projects:${projectId}`, 'gt', JSON.stringify(taskIdsToRemove));
      }

      // Add
      await redisClient.hset(`projects:${projectId}`, 'tasks', JSON.stringify(tasksId));
      await redisClient.hset(`projects:${projectId}`, 'gt', JSON.stringify(gtTasksId));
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

export async function run(redisClient: Redis, databaseClient: DatabaseClient): Promise<void> {
  try {
    await createLSInMongoDB(redisClient, databaseClient);
  } catch (error) {
    throw 'in syncRedisManager: ' + error;
  }
}
