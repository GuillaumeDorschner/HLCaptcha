import { run as runCampaignManager } from './campaignsManager';
import { run as runGroundTruth } from './groundTruthManager';
import { run as runSyncRedis } from './syncRedisManager';
import { run as runDeleteMongo } from './deleteMongo';
import { run as runDeleteRedis } from './deleteRedis';

async function main() {
  try {
    // console.log('Starting delete Mongo job...');
    // await runDeleteMongo();
    // console.log('Delete job completed successfully ✅');

    // console.log('Starting delete Redis job...');
    // await runDeleteRedis();
    // console.log('Delete Redis job completed successfully ✅');

    console.log('Starting Projects job...');
    await runCampaignManager();
    console.log('Campaign gt job completed successfully ✅');

    console.log('Starting GroundTruth job...');
    await runGroundTruth();
    console.log('GroundTruth job completed successfully ✅');

    console.log('Starting syncredis job...');
    await runSyncRedis();
    console.log('Syncredis job completed successfully ✅');

    console.log('All jobs completed successfully! ✅');
  } catch (error) {
    throw new Error(`in jobs: ${error}`);
  }
}

// TODO: change this to a cron job
// TODO: change 30 seconds to 10 min
// TODO: in the future rerun the job and put a process.exit(0); to end the job
setInterval(() => {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
  console.log('Job run successfully');
}, 30 * 1000);
