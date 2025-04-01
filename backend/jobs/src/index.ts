import { run as runCampaignGt } from './campaignGt';
import { run as runSyncRedis } from './jobs/syncRedis';

async function main() {
  try {
    console.log('Starting campaign gt job...');
    await runCampaignGt();
    console.log('Campaign gt job completed successfully');

    console.log('Starting syncredis job...');
    await runSyncRedis();
    console.log('Syncredis job completed successfully');
  } catch (error) {
    console.error('Error running jobs:', error);
    or('Error running jobs:', error);
    process.exit(1);
  }
}

// Execute the main function
main().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
