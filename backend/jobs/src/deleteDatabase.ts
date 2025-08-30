import { DatabaseClient } from 'shared';

async function resetDatabase(databaseClient: DatabaseClient) {
  try {
    await databaseClient.dropDatabase(); // delete all 💣
    console.log(`Database dropped.`);
  } catch (error) {
    throw error;
  }
}

export async function run(databaseClient: DatabaseClient): Promise<void> {
  try {
    await resetDatabase(databaseClient);
  } catch (error) {
    throw 'in delete database: ' + error;
  }
}
