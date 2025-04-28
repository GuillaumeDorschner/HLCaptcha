import { MongoClient } from 'mongodb';

export async function syncLSProjects(): Promise<void> {
  try {
    const client = new MongoClient(
      `mongodb://${process.env.MONGO_INITDB_ROOT_USERNAME}:${process.env.MONGO_INITDB_ROOT_PASSWORD}@${process.env.DOMAIN}:${process.env.MONGO_PORT}`,
    );
    console.log(
      `mongodb://${process.env.MONGO_INITDB_ROOT_USERNAME}:${process.env.MONGO_INITDB_ROOT_PASSWORD}@${process.env.DOMAIN}:${process.env.MONGO_PORT}`,
    );
    await client.connect();
    const db = client.db(process.env.MONGO_INITDB_DATABASE);
    const projectsColl = db.collection('Projects');

    const projectResponse = await fetch(`http://${process.env.DOMAIN}:${process.env.LABELSTUDIO_PORT}/api/projects/`, {
      method: 'GET',
      headers: {
        Authorization: `Token ${process.env.LABEL_STUDIO_USER_TOKEN}`,
      },
    });

    const dataProjects = await projectResponse.json();
    const projects = dataProjects.results;

    // loop insert projects
    // TODO: If deletes and adds happen simultaneously, be careful as Label Studio creates IDs for deletions.
    // We may need to add timestamp verification or accept this limitation.
    console.log(dataProjects);
    for (let project of projects) {
      let idProject = null;
      console.log(`\n--- Project: ${project.id} ---`);
      const existing = await projectsColl.findOne({ id: project.id });
      const tasksResponse = await fetch(
        `http://${process.env.DOMAIN}:${process.env.LABELSTUDIO_PORT}/api/tasks/?project=${project.id}&fields=all`,
        {
          method: 'GET',
          headers: {
            Authorization: `Token ${process.env.LABEL_STUDIO_USER_TOKEN}`,
          },
        },
      );

      const tasks = (await tasksResponse.json()).tasks;

      if (!existing) {
        const result = await projectsColl.insertOne(project);
        idProject = result.insertedId;
        console.log(`🆕 Inserted new project`);
      } else {
        idProject = existing._id;
      }

      const tasksColl = db.collection('Tasks');

      // check ls and mongo
      const lsTaskIds = tasks.map((t: any) => t.id);
      const mongoTasks = await tasksColl.find({ project: project.id }).toArray();
      const mongoTasksId = mongoTasks.map((t) => t.id);

      // Tasks delete (no longer exists in LS)
      const tasksToRemoveDocs = mongoTasks.filter((t) => !lsTaskIds.includes(t.id));
      const taskIdsToRemove = tasksToRemoveDocs.map((t) => t.id);
      const taskObjectIdsToRemove = tasksToRemoveDocs.map((t) => t._id);

      if (taskIdsToRemove.length > 0) {
        await tasksColl.deleteMany({ id: { $in: taskIdsToRemove } });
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
        const insertResult = await tasksColl.insertMany(tasksToAdd);
        console.log(`🆕 Inserted ${insertResult.insertedCount} new tasks`);
      }
    }

    await client.close();
  } catch (error) {
    throw error;
  }
}

export async function run(): Promise<void> {
  try {
    await syncLSProjects();
  } catch (error) {
    throw 'in campaignManager: ' + error;
  }
}
