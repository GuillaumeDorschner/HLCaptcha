import { WebSocketServer, WebSocket } from 'ws';
import { TaskManager } from '../services/taskManager';
import { RedisHandler } from '../services/redisHandler';
import { MongoHandler } from '../services/MongoHandler';
import dotenv from 'dotenv';

dotenv.config();

const WS_PORT = Number(process.env.WS_PORT) || 4000;

export class WebSocketManager {
  private ws: WebSocketServer;
  private taskManager: TaskManager;
  private redisHandler: RedisHandler;
  private mongo = new MongoHandler();
  private clients: Set<WebSocket> = new Set();

  constructor(redisHandler: RedisHandler, mongo: MongoHandler, taskManager: TaskManager) {
    this.redisHandler = redisHandler;
    this.taskManager = taskManager;

    this.ws = new WebSocketServer({ port: WS_PORT });
    console.log(`WebSocket server running on port: ${WS_PORT}`);

    this.ws.on('connection', (socket: WebSocket) => {
      console.log('New client connected to WebSocket server');
      this.clients.add(socket);

      socket.on('message', (rawData) => {
        try {
          const message = JSON.parse(rawData.toString());
          this.handleMessage(socket, message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });

      socket.on('close', () => {
        console.log('WebSocket disconnected');
        this.clients.delete(socket);
      });
    });
  }

  private async handleMessage(ws: WebSocket, message: any) {
    switch (message.event) {
      case 'init_captcha':
        {
          const { userId, mode } = message.data;
          console.log(`User ${userId} requested captcha in mode: ${mode}`);

          const task = await this.taskManager.assignTask(userId);
          if (task) {
            ws.send(JSON.stringify({ event: 'task_assigned', data: task }));
          } else {
            ws.send(JSON.stringify({ event: 'error', message: 'No tasks available' }));
          }
        }
        break;
      case 'init_captcha':
        {
          const { userId, mode } = message.data;
          console.log(`User ${userId} requested captcha in mode: ${mode}`);

          const task = await this.taskManager.assignTask(userId);
          if (task) {
            ws.send(JSON.stringify({ event: 'task_assigned', data: task }));
          } else {
            ws.send(JSON.stringify({ event: 'error', message: 'No tasks available' }));
          }
        }
        break;

      default:
        console.error('Unknown WebSocket event:', message.event);
        ws.send(JSON.stringify({ event: 'error', message: 'Unknown event' }));
    }
  }

  public broadcast(data: object) {
    const message = JSON.stringify(data);
    for (const client of this.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }
  }
}
