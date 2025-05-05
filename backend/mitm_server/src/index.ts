import { MITM_PORT } from './config';
import * as http from 'http';
import { APIServer } from './api/api';
import { WebSocketManager } from './ws/ws';

const apiServer = new APIServer();
const app = apiServer.getApp();
const server = http.createServer(app);

server.listen(MITM_PORT, () => {
  console.log(`API Server running on port: ${MITM_PORT}`);
});

const wsManager = new WebSocketManager();
