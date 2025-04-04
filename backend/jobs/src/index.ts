import { run as runCampaignManager } from './campaignsManager';
import { run as runGroundTruth } from './groundTruthManager';
import { run as runSyncRedis } from './syncRedisManager';
import { run as runDelete } from './deleteMongo';

async function main() {
  try {
    console.log('Starting delete job...');
    // await runDelete();
    // console.log('Delete job completed successfully ✅');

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
    throw new Error(`Error in jobs: ${error}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
