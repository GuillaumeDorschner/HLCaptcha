import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';

// check if LS not in mongoDB
//        create skeleton + insert in redis
async function createLSInMongoDB(): Promise<void> {
  try {
    // Get all task annotations (GET /api/tasks/:id/annotations/)
    const response = await fetch('http://localhost:8080/api/tasks/1/annotations/', {
      method: 'GET',
      headers: {
        Authorization: 'Token  f1c51452a82b1b6f94fa0c3641640139b962e9d7',
      },
    });

    const body = await response.json();
    console.log(body);
    console.log('Creating LS in MongoDB with projects:', projects);
    // Perform creation logic here with 'projects'
  } catch (error) {
    throw new Error('Error creating LS in MongoDB: ' + error);
  }
}

// check ls in bd if yes, update it
async function updateLSInMongoDB(): Promise<void> {
  try {
    // Get task list (GET /api/tasks/)
    const response = await fetch('http://localhost:8080/api/tasks/?project=1&fields=task_only', {
      method: 'GET',
      headers: {
        Authorization: 'Token  f1c51452a82b1b6f94fa0c3641640139b962e9d7',
      },
    });

    const body = await response.json();
    console.log(body);
    console.log('Updating LS in MongoDB with projects:', projects);
    // Perform update logic here with 'projects'
  } catch (error) {
    throw new Error('Error updating LS in MongoDB: ' + error);
  }
}

(async function main(): Promise<void> {
  try {
    await createLSInMongoDB();
    await updateLSInMongoDB();
  } catch (error) {
    console.error(error);
  }
})();
