import { Redis } from 'ioredis';
import { DatabaseClient } from 'shared';

export async function syncLSProjects(redisClient: Redis, databaseClient: DatabaseClient): Promise<void> {
  try {
    const projectResponse = await fetch(
      `http://${process.env.LABELSTUDIO_HOST}:${process.env.LABELSTUDIO_PORT}/api/projects/`,
      {
        method: 'GET',
        headers: {
          Authorization: `Token ${process.env.LABEL_STUDIO_USER_TOKEN}`,
        },
      },
    );

    const dataProjects = await projectResponse.json();
    const projects = dataProjects.results;

    // loop insert projects
    // TODO: If deletes and adds happen simultaneously, be careful as Label Studio creates IDs for deletions.
    // We may need to add timestamp verification or accept this limitation.
    for (let project of projects) {
      let idProject = null;
      console.log(`\n--- Project: ${project.id} ---`);
      const existing = await databaseClient.findOneProject('Projects', project.id);
      const tasksResponse = await fetch(
        `http://${process.env.LABELSTUDIO_HOST}:${process.env.LABELSTUDIO_PORT}/api/tasks/?project=${project.id}&fields=all`,
        {
          method: 'GET',
          headers: {
            Authorization: `Token ${process.env.LABEL_STUDIO_USER_TOKEN}`,
          },
        },
      );

      const tasks = (await tasksResponse.json()).tasks;

      if (!existing) {
        const result = await databaseClient.insertOneProject('Projects', project);
        idProject = result.insertedId;
        console.log(`🆕 Inserted new project`);
      } else {
        idProject = existing._id;
      }

      // check ls and mongo
      const lsTaskIds = tasks.map((t: any) => t.id);
      const mongoTasks = await databaseClient.findTasksByProject('Projects', project.id);
      const mongoTasksId = mongoTasks.map((t) => t.id);

      // Tasks delete (no longer exists in LS)
      const tasksToRemoveDocs = mongoTasks.filter((t) => !lsTaskIds.includes(t.id));
      const taskIdsToRemove = tasksToRemoveDocs.map((t) => t.id);
      const taskObjectIdsToRemove = tasksToRemoveDocs.map((t) => t._id);

      if (taskIdsToRemove.length > 0) {
        await databaseClient.deleteManyTasks('Tasks', taskIdsToRemove);
        console.log(`🗑️ Removed ${taskIdsToRemove.length} old tasks`);
      }

      // Tasks à ajouter
      let tasksToAdd = tasks.filter((t: any) => !mongoTasksId.includes(t.id));
      tasksToAdd = tasksToAdd.map((t: any) => {
        return {
          ...t,
          // project_id: project.id,
          ground_truth: null,
        };
      });

      if (tasksToAdd.length > 0) {
        const insertResult = await databaseClient.insertManyTasks('Tasks', tasksToAdd);
        console.log(`🆕 Inserted ${insertResult.insertedCount} new tasks`);
      }
    }
  } catch (error) {
    throw error;
  }
}

export async function run(redisClient: Redis, databaseClient: DatabaseClient): Promise<void> {
  try {
    await syncLSProjects(redisClient, databaseClient);
  } catch (error) {
    throw 'in campaignManager: ' + error;
  }
}
