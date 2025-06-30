import { Redis } from 'ioredis';
import { DatabaseClient } from 'shared';

async function createLSInMongoDB(redisClient: Redis, databaseClient: DatabaseClient): Promise<void> {
  try {
    const projectNotFinishId = await databaseClient.notFinishProjectId('tasks');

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
      const noGtIds = [];
      const gtIds = [];

      for (const t of tasks) {
        if (t.ground_truth === null) {
          noGtIds.push(t.id);
        } else {
          gtIds.push(t.id);
        }
      }

      await redisClient.hset(`projects:${projectId}`, 'tasks', JSON.stringify(noGtIds), 'gt', JSON.stringify(gtIds));

      console.log(`Project ${projectId} synced atomically (tasks: [${noGtIds}], gt: [${gtIds}])`);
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
