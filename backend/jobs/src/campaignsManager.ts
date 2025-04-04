import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';
import { MongoClient, ObjectId } from 'mongodb';

export async function syncLSProjects(): Promise<void> {
  try {
    const client = new MongoClient(
      `mongodb://${process.env.MONGO_ROOT_USER}:${process.env.MONGO_ROOT_PASSWORD}@localhost:27017`,
    );
    await client.connect();
    const db = client.db('mydatabase');
    const projectsColl = db.collection('Projects');

    const projectResponse = await fetch(`http://${process.env.DOMAIN}:${process.env.LABELSUTDIO_PORT}/api/projects/`, {
      method: 'GET',
      headers: {
        Authorization: `Token ${process.env.LABEL_STUDIO_ACCESS_TOKEN}`,
      },
    });

    const dataProjects = await projectResponse.json();
    const projects = dataProjects.results;

    // loop insert projects
    // TODO: If deletes and adds happen simultaneously, be careful as Label Studio creates IDs for deletions.
    // We may need to add timestamp verification or accept this limitation.
    for (let project of projects) {
      console.log('Project: ', project.id);
      const existing = await projectsColl.findOne({ id: project.id });
      const tasksResponse = await fetch(`http://localhost:8080/api/tasks/?project=${project.id}&fields=all`, {
        method: 'GET',
        headers: {
          Authorization: `Token ${process.env.LABEL_STUDIO_ACCESS_TOKEN}`,
        },
      });

      const tasks = (await tasksResponse.json()).tasks;

      if (!existing) {
        // insert project
        project.tasks = [];
        project.GTtasks = [];
        await projectsColl.insertOne(project);
        console.log(`🆕 Inserted new project`);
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
        await projectsColl.updateOne({ id: project.id }, { $pull: { tasks: { $in: taskObjectIdsToRemove } } } as any);
        console.log(`🗑️ Removed ${taskIdsToRemove.length} old tasks`);
      }

      // Tasks à ajouter
      const tasksToAdd = tasks.filter((t: any) => !mongoTasksId.includes(t.id));
      if (tasksToAdd.length > 0) {
        const insertResult = await tasksColl.insertMany(tasksToAdd);
        const insertedTaskObjectIds = Object.values(insertResult.insertedIds);
        console.log(`Inserted ${insertedTaskObjectIds.length} new tasks`);

        await projectsColl.updateOne({ id: project.id }, { $push: { tasks: { $each: insertedTaskObjectIds } } } as any);
        console.log(`🆕 Inserted ${insertResult.insertedCount} new tasks`);
      }
    }

    await client.close();
    console.log('✅ MongoDB sync completed');
  } catch (error) {
    throw new Error('❌ Error syncing LS projects: ' + error);
  }
}

export async function run(): Promise<void> {
  try {
    await syncLSProjects();
  } catch (error) {
    throw new Error('Error running campaignManager: ' + error);
  }
}
