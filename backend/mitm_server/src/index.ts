import http from 'http';
import { APIServer } from './api/api';
import { WebSocketManager } from './ws/ws';
import { RedisHandler } from './services/redisHandler';
import { MongoHandler } from './services/MongoHandler';
import { TaskManager } from './services/taskManager';

const PORT = process.env.MITM_PORT || 3000;

const redisHandler = new RedisHandler();
const mongoHandler = new MongoHandler();
const taskManager = new TaskManager(redisHandler, mongoHandler);

const apiServer = new APIServer(redisHandler, mongoHandler, taskManager);
const app = apiServer.getApp();

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`API Server running on port: ${PORT}`);
});

const wsManager = new WebSocketManager(redisHandler, mongoHandler, taskManager);
