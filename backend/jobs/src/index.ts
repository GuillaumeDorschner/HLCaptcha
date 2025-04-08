import { run as runCampaignManager } from './campaignsManager';
import { run as runGroundTruth } from './groundTruthManager';
import { run as runSyncRedis } from './syncRedisManager';
import { run as runDeleteMongo } from './deleteMongo';
import { run as runDeleteRedis } from './deleteRedis';

async function main() {
  try {
    // console.log('Starting delete Mongo job...');
    // await runDeleteMongo(); // For dev only
    // console.log('Delete job completed successfully ✅');

    // console.log('Starting delete Redis job...');
    // await runDeleteRedis(); // For dev only
    // console.log('Delete Redis job completed successfully ✅');

    console.log('Starting campaign Projects job...');
    await runCampaignManager();
    console.log('Campaign gt job completed successfully ✅');

    console.log('Starting GroundTruth job...');
    await runGroundTruth();
    console.log('GroundTruth job completed successfully ✅');

    console.log('Starting syncredis job...');
    await runSyncRedis();
    console.log('Syncredis job completed successfully ✅');

    console.log('All jobs completed successfully! ✅');
    process.exit(0);
  } catch (error) {
    throw new Error(`in jobs: ${error}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
