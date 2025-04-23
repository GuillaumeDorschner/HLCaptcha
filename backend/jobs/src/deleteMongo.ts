import { MongoClient } from 'mongodb';

const client = new MongoClient(
  `mongodb://${process.env.MONGO_ROOT_USER}:${process.env.MONGO_ROOT_PASSWORD}@${process.env.DOMAIN}:${process.env.MONGO_PORT}`,
);

async function resetDatabase() {
  try {
    await client.connect();
    const db = client.db('mydatabase');
    await db.dropDatabase(); // delete all 💣
    console.log(`Database dropped.`);
  } catch (error) {
    throw error;
  } finally {
    await client.close();
  }
}

export async function run(): Promise<void> {
  try {
    await resetDatabase();
  } catch (error) {
    throw 'in delete Mongo: ' + error;
  }
}
