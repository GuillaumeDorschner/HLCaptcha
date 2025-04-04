import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';
import { MongoClient } from 'mongodb';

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
    for (let project of projects) {
      const existing = await projectsColl.findOne({ id: project.id });
      console.log(project.id);
      const tasksResponse = await fetch(`http://localhost:8080/api/tasks/?project=${project.id}&fields=all`, {
        method: 'GET',
        headers: {
          Authorization: `Token ${process.env.LABEL_STUDIO_ACCESS_TOKEN}`,
        },
      });

      let tasks = await tasksResponse.json();
      tasks = tasks.tasks;

      if (!existing) {
        project.tasks = [];
        project.GTtasks = [];
      }

      if (existing) {
        await projectsColl.updateOne({ id: project.id }, { $set: project });
        console.log(`🔁 Updated project ${project.id}`);
      } else {
        await projectsColl.insertOne(project);
        console.log(`🆕 Inserted project ${project.id}`);
      }

      // Loop insert tasks
      const tasksColl = db.collection('Tasks');
      for (let task of tasks) {
        const existingTask = await tasksColl.findOne({ id: task.id });
        if (!existingTask) {
          task.project = project.id;
          await tasksColl.insertOne(task);
          console.log(`🆕 Inserted task ${task.id}`);
        }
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
