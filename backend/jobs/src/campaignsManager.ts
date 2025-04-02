import { MongoHandler } from 'shared';
import { RedisHandler } from 'shared';

// Vérifier si LS n'est pas dans MongoDB
async function createLSInMongoDB(): Promise<void> {
  try {
    const response = await fetch(`${process.env.DOMAIN}:${process.env.LABELSUTDIO_PORT}/api/projects/`, {
      method: 'GET',
      headers: {
        Authorization: `Token  ${process.env.LABEL_STUDIO_ACCESS_TOKEN}`,
      },
    });

    const body = await response.json();

    // const projects = body.results;

    // console.log('Creating LS in MongoDB with projects:', projects);

    const mongo = await MongoHandler.get();
    // const chats = await mongo.find('task', { project: 'chat' });
    // const isHealthy = await mongo.healthCheck();

    // Logique de création ici : vérifier si le projet existe déjà dans MongoDB
    // for (const project of projects) {
    //   const existingProject = await MongoHandler.findOne({ id: project.id });
    //   if (!existingProject) {
    //     // Insertion dans MongoDB si le projet n'existe pas
    //     await MongoHandler.insertOne(project);
    //     console.log(`Project ${project.id} inserted.`);
    //   }
    // }

    // // Ajouter les projets à Redis si nécessaire (exemple simple)
    // await RedisHandler.set('projects', JSON.stringify(projects));
  } catch (error) {
    throw new Error('Error creating LS in MongoDB: ' + error);
  }
}

// // Vérifier les projets dans MongoDB et les mettre à jour
// async function updateLSInMongoDB(): Promise<void> {
//   try {
//     const response = await fetch(`${process.env.DOMAIN}:${process.env.LABELSUTDIO_PORT}/api/projects/`, {
//       method: 'GET',
//       headers: {
//         Authorization: `Token  ${process.env.LABEL_STUDIO_ACCESS_TOKEN}`,
//       },
//     });

//     const body = await response.json();
//     console.log(body);

//     const projects = body.results; // Adapter selon la structure exacte

//     console.log('Updating LS in MongoDB with projects:', projects);

//     // Logique de mise à jour ici : vérifier si le projet existe et mettre à jour
//     for (const project of projects) {
//       const existingProject = await MongoHandler.findOne({ id: project.id });
//       if (existingProject) {
//         // Mettre à jour le projet dans MongoDB
//         await MongoHandler.updateOne({ id: project.id }, { $set: project });
//         console.log(`Project ${project.id} updated.`);
//       } else {
//         console.log(`Project ${project.id} does not exist in DB, skipping update.`);
//       }
//     }
//   } catch (error) {
//     throw new Error('Error updating LS in MongoDB: ' + error);
//   }
// }

export async function run(): Promise<void> {
  try {
    await createLSInMongoDB();
    // await updateLSInMongoDB();
  } catch (error) {
    throw new Error('Error running campaignManager: ' + error);
  }
}
