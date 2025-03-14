import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import bodyParser from 'body-parser';
import { RedisHandler } from '../services/redisHandler';
import { MongoHandler } from '../services/MongoHandler';
import { TaskManager } from '../services/taskManager';

const DOMAIN = process.env.DOMAIN || 'http://localhost';
const LABEL_PORT = process.env.LABELSUTDIO_PORT || 8080;

export class APIServer {
  private app = express();
  private redisHandler: RedisHandler;
  private mongoHandler: MongoHandler;
  private taskManager: TaskManager;

  public constructor(redisHandler: RedisHandler, mongoHandler: MongoHandler, taskManager: TaskManager) {
    this.redisHandler = redisHandler;
    this.mongoHandler = mongoHandler;
    this.taskManager = taskManager;
    this.configureMiddleware();
    this.setupProxy();
  }

  private configureMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(cookieParser());
    this.app.use(bodyParser.json());
  }

  public getApp() {
    return this.app;
  }

  private setupProxy() {
    this.app.use(
      '/',
      createProxyMiddleware({
        target: `${DOMAIN}:${LABEL_PORT}`,
        changeOrigin: true,
        // pathFilter: ['/projects/*/*'], // TODO: do the firewall add all the necessary paths see https://github.com/chimurai/http-proxy-middleware/blob/master/recipes/pathFilter.md
        on: {
          proxyReq: (proxyReq, req, res) => {
            if (req.method === 'POST' && (req as express.Request).body) {
              console.log('POST intercepted:', req.url);
              const bodyData = JSON.stringify((req as express.Request).body);
              console.log('POST body:', bodyData);
              proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
              proxyReq.write(bodyData);
              proxyReq.end();
            }
          },
        },
      }),
    );

    this.app.use((req, res) => {
      res.status(404).send('Not found');
    });
  }

  // --- Health check ---
  public healthCheck(): void {
    this.app.get('/health', async (req, res) => {
      try {
        const redisHealthy = await this.redisHandler.healthCheck();
        const mongoHealthy = await this.mongoHandler.healthCheck();
        // TODO: const ground_truth = await this ground_truth.healthCheck();

        if (!redisHealthy || !mongoHealthy) {
          return res.status(500).json({
            status: 'unhealthy',
            services: { redis: redisHealthy, mongo: mongoHealthy },
          });
        }

        res.json({ status: 'healthy', services: { redis: redisHealthy, mongo: mongoHealthy } });
      } catch (error) {
        res.status(500).json({ status: 'unhealthy', error: error.message });
      }
    });
  }
}
