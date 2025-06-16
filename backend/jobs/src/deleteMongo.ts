import { DatabaseClient } from 'shared';

async function resetDatabase(databaseClient: DatabaseClient) {
  try {
    databaseClient.dropDatabase(); // delete all 💣
    console.log(`Database dropped.`);
  } catch (error) {
    throw error;
  }
}

export async function run(databaseClient: DatabaseClient): Promise<void> {
  try {
    await resetDatabase(databaseClient);
  } catch (error) {
    throw 'in delete Mongo: ' + error;
  }
}
