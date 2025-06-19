import { run as runCampaignManager } from './campaignsManager';
import { run as runGroundTruth } from './groundTruthManager';
import { run as runSyncRedis } from './syncRedisManager';
import { run as runDeleteDatabase } from './deleteDatabase';
import { run as runDeleteRedis } from './deleteRedis';
import { Redis } from 'ioredis';
import { RedisClient, DatabaseFactory, DatabaseClient } from 'shared';

async function main() {
  try {
    const redisClient: Redis = RedisClient.getInstance();
    const databaseClient: DatabaseClient = await DatabaseFactory.createClient();

    // console.log('Starting delete Redis job...');
    // await runDeleteRedis(redisClient, databaseClient);
    // console.log('Delete Redis job completed successfully ✅');

    // console.log('Starting delete Mongo job...');
    // await runDeleteMongo(redisClient, databaseClient);
    // console.log('Delete job completed successfully ✅');

    console.log('Starting Projects job...');
    await runCampaignManager(redisClient, databaseClient);
    console.log('Campaign gt job completed successfully ✅');

    console.log('Starting GroundTruth job...');
    await runGroundTruth(redisClient, databaseClient);
    console.log('GroundTruth job completed successfully ✅');

    console.log('Starting syncredis job...');
    await runSyncRedis(redisClient, databaseClient);
    console.log('Syncredis job completed successfully ✅');

    console.log('All jobs completed successfully! ✅');
  } catch (error) {
    throw new Error(`in jobs: ${error}`);
  }
}

// TODO: change this to a cron job 30 seconds to 10 min in the future rerun the job and put a process.exit(0); to end the job
setInterval(() => {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
  console.log('Job run successfully');
}, 30 * 1000);
