import { MITM_PORT } from './config';
import * as http from 'http';
import { APIServer } from './api/api';
import { TaskManager } from './services/taskManager';
import { WebSocketManager } from './ws/ws';

async function main() {
  const apiServer = new APIServer();
  const app = apiServer.getApp();
  const server = http.createServer(app);

  server.listen(MITM_PORT, () => {
    console.log(`API Server running on port: ${MITM_PORT}`);
  });

  const taskManager = await TaskManager.build();
  const wsManager = new WebSocketManager(taskManager);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
