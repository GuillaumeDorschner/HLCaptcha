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
    const campaign = db.collection('Campaign');

    const response = await fetch(`${process.env.DOMAIN}:${process.env.LABELSUTDIO_PORT}/api/projects/`, {
      method: 'GET',
      headers: {
        Authorization: `Token ${process.env.LABEL_STUDIO_ACCESS_TOKEN}`,
      },
    });

    const dataProjects = await response.json();
    const projects = dataProjects.results;

    for (const project of projects) {
      const existing = await campaign.findOne({ id: project.id });
      const dataans = await fetch(`http://localhost:8080/api/tasks/?project=${project.id}&fields=all`, {
        method: 'GET',
        headers: {
          Authorization: `Token ${process.env.LABEL_STUDIO_ACCESS_TOKEN}`,
        },
      });

      const body = await response.json();
      const tasks = body.results;
      console.log(tasks);

      if (existing) {
        await campaign.updateOne({ id: project.id }, { $set: project });
        console.log(`🔁 Updated project ${project.id}`);
      } else {
        await campaign.insertOne(project);
        console.log(`🆕 Inserted project ${project.id}`);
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
