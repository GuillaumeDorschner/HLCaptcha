import { WS_PORT, AUTH } from '../config';
import jwt from 'jsonwebtoken';
import { WebSocketServer, WebSocket } from 'ws';
import { TaskManager } from '../services/taskManager';
const SECRET = AUTH.oidcSecret || 'a-string-secret-at-least-256-bits-long';

export class WebSocketManager {
  private ws: WebSocketServer;
  private taskManager: TaskManager;
  private clients: Set<WebSocket> = new Set();

  constructor() {
    this.taskManager = new TaskManager();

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

      socket.on('ping', () => {
        console.log('WS: Health check ok');
        socket.pong();
      });

      socket.on('close', () => {
        console.log('WebSocket disconnected');
        this.clients.delete(socket);
      });
    });
  }

  private async handleMessage(ws: WebSocket, message: any) {
    try {
      if (!message) {
        console.error('Invalid message format');
        ws.send(JSON.stringify({ event: 'error', message: 'Invalid message format' }));
        return;
      }

      const token = message.data.token;
      if (!token) {
        console.error('Token is required');
        ws.send(JSON.stringify({ event: 'error', message: 'Token is required' }));
        return;
      }

      let decoded: any;
      try {
        decoded = jwt.verify(token, SECRET);
      } catch (err) {
        console.error('Token verification failed:', err);
        ws.send(JSON.stringify({ event: 'error', message: 'Invalid token' }));
        return;
      }

      const userId = decoded.sub;
      if (!userId) {
        console.error('Provided token does not contain user ID');
        ws.send(JSON.stringify({ event: 'error', message: 'User ID not found in token' }));
        return;
      }

      switch (message.event) {
        case 'init_captcha':
          {
            const answer = await this.taskManager.taskAssigned(userId);
            ws.send(JSON.stringify(answer));
          }
          break;

        case 'task_completed':
          {
            const data = message.data;
            const answer = await this.taskManager.verifyTask(userId, data);

            ws.send(JSON.stringify(answer));
          }
          break;

        default:
          console.error('Unknown WebSocket event:', message.event);
          ws.send(JSON.stringify({ event: 'error', message: 'Unknown event' }));
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error);
      ws.send(JSON.stringify({ event: 'error', message: 'Internal server error' }));
      return;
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
