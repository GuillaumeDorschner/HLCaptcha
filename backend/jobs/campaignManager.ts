// // check ls in bd if yes, update it
// async function updateLSInMongoDB(): Promise<void> {
//   try {
//     const projects = await fetchAllProjectLS();
//     console.log('Updating LS in MongoDB with projects:', projects);
//     // Perform update logic here with 'projects'
//   } catch (error) {
//     throw new Error('Error updating LS in MongoDB: ' + error);
//   }
// }

// // check if LS not in mongoDB
// //        create skeleton + insert in redis
// async function createLSInMongoDB(): Promise<void> {
//   try {
//     const projects = await fetchAllProjectLS();
//     console.log('Creating LS in MongoDB with projects:', projects);
//     // Perform creation logic here with 'projects'
//   } catch (error) {
//     throw new Error('Error creating LS in MongoDB: ' + error);
//   }
// }

(async function main(): Promise<void> {
  try {
    // await updateLSInMongoDB();
    // await createLSInMongoDB();
    const projects = await fetchAllProjectLS();
    console.log('Projects fetched:', projects);
  } catch (error) {
    console.error(error);
  }
})();

// const url = `${process.env.DOMAIN}${process.env.LABELSUTDIO_PORT}/api/projects/`;

async function fetchAllProjectLS(): Promise<any> {
  const url = `http://localhost:8080/api/projects/`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Token ${process.env.LABEL_STUDIO_ACCESS_TOKEN}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Fetch failed with status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error('Error fetching project LS: ' + error);
  }
}
