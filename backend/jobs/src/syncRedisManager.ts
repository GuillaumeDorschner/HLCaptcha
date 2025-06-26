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
      const tasksId = tasks.map((task) => task.id);
      const gtTasks = tasks.filter((task) => task.ground_truth !== null);
      const gtTasksId = gtTasks.map((task) => task.id);
      const notGtTasks = tasks.filter((task) => task.ground_truth === null);
      const notGtTasksId = notGtTasks.map((task) => task.id);

      const allTasksRedis = JSON.parse((await redisClient.hget(`projects:${projectId}`, 'tasks')) ?? '[]');
      const allGTRedis = JSON.parse((await redisClient.hget(`projects:${projectId}`, 'gt')) ?? '[]');

      const removeTasksNOTGT = allTasksRedis.filter((task: any) => !notGtTasksId.includes(task.id));
      const removeTasksNOTGTId = removeTasksNOTGT.map((task: any) => task.id);
      const addTasksNOTGT = notGtTasks.filter((task: any) => !allGTRedis.includes(task.id));
      const addTasksNOTGTID = addTasksNOTGT.map((task: any) => task.id);
      const addTasksGT = gtTasks.filter((task: any) => allGTRedis.includes(task.id));
      const addTasksGTId = addTasksGT.map((tasks: any) => tasks.id);

      // Remove
      if (removeTasksNOTGTId.length > 0) {
        await redisClient.hdel(`projects:${projectId}`, 'tasks', JSON.stringify(removeTasksNOTGTId));
        console.log(`Removed tasks from project ${projectId}:`, removeTasksNOTGT);
      }

      // Add
      if (addTasksNOTGTID.length > 0) {
        await redisClient.hset(`projects:${projectId}`, 'tasks', JSON.stringify(addTasksNOTGTID));
        console.log(`Added tasks to project ${projectId}:`, addTasksNOTGTID);
      }
      if (addTasksGTId.length > 0) {
        await redisClient.hset(`projects:${projectId}`, 'gt', JSON.stringify(addTasksGTId));
        console.log(`Added ground truth tasks to project ${projectId}:`, addTasksGTId);
      }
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
