import { MongoClient } from 'mongodb';

const client = new MongoClient(
  `mongodb://${process.env.MONGO_ROOT_USER}:${process.env.MONGO_ROOT_PASSWORD}@localhost:27017`,
);

async function resetDatabase() {
  try {
    await client.connect();
    const db = client.db('mydatabase');
    await db.dropDatabase(); // delete all 💣
    console.log(`Database dropped.`);
  } catch (err) {
    console.error('Erreur :', err);
  } finally {
    await client.close();
  }
}

export async function run(): Promise<void> {
  try {
    await resetDatabase();
  } catch (error) {
    throw new Error('Error running campaignManager: ' + error);
  }
}
