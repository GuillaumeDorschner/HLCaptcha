// check ls in bd if yes, update it
async function updateLSInMongoDB(): Promise<void> {
  try {
  } catch (error) {
    throw new Error('Error updating LS in MongoDB: ' + error);
  }
}

// check if LS not in mongoDB
//        create skeleton + insert in redis
async function createLSInMongoDB(): Promise<void> {
  try {
  } catch (error) {
    throw new Error('Error creating LS in MongoDB: ' + error);
  }
}

try {
  updateLSInMongoDB();
  createLSInMongoDB();
} catch (error) {
  console.error(error);
}
