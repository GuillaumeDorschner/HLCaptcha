import { MongoClient } from 'mongodb';

const client = new MongoClient(
  `mongodb://${process.env.MONGO_INITDB_ROOT_USERNAME}:${process.env.MONGO_INITDB_ROOT_PASSWORD}@${process.env.MONGO_HOST}:${process.env.MONGO_PORT}`,
);

async function resetDatabase() {
  try {
    await client.connect();
    const db = client.db(process.env.MONGO_INITDB_DATABASE);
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
