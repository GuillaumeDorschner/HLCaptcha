import express, { Request, Response, Application } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import bodyParser from 'body-parser';
import { RedisHandler } from 'shared';
import { MongoHandler } from 'shared';
import { TaskManager } from '../services/taskManager';

const DOMAIN = process.env.DOMAIN;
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
    // this.configureMiddleware();
    this.setupProxy();
    this.route();
  }

  private configureMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(cookieParser());
    this.app.use(bodyParser.json());
  }

  public getApp(): Application {
    return this.app;
  }

  private setupProxy() {
    // TODO: the mitm will be deprecated in the future since captcha integration is done in the frontend
    // this.app.use(
    //   '/',
    //   createProxyMiddleware({
    //     target: `http://${DOMAIN}:${LABEL_PORT}`,
    //     changeOrigin: true,
    //     // pathFilter: ['/projects/*/*'],
    //     on: {
    //       proxyReq: (proxyReq, req, res) => {
    //         if (req.method === 'POST' && (req as express.Request).body) {
    //           console.log('POST intercepted:', req.url);
    //           const bodyData = JSON.stringify((req as express.Request).body);
    //           console.log('POST body:', bodyData);
    //           proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
    //           proxyReq.write(bodyData);
    //           proxyReq.end();
    //         }
    //       },
    //     },
    //   }),
    // );
    // this.app.use((req, res) => {
    //   res.status(404).send('Not found');
    // });
  }

  public route(): void {
    this.app.get('/', (req, res) => {
      res.send('See the API server running on <a href="./api">/api</a>');
    });
    this.app.get('/api', (req, res) => {
      res.send('nothing here for now');
    });
    this.app.get('/api/health', async (req: any, res: any) => {
      try {
        const redisHealthy = await this.redisHandler.healthCheck();
        const mongoHealthy = await this.mongoHandler.healthCheck();

        if (!redisHealthy || !mongoHealthy) {
          return res.status(500).json({
            status: 'unhealthy',
            services: { redis: redisHealthy, mongo: mongoHealthy },
          });
        }

        res.json({ status: 'healthy', services: { redis: redisHealthy, mongo: mongoHealthy } });
      } catch (error: unknown) {
        console.error('Health check error:', error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ status: 'unhealthy', error: errorMessage });
      }
    });
  }

  // --- Health check ---
  public healthCheck(): void {
    this.app.get('/health', async (req: any, res: any) => {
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
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ status: 'unhealthy', error: errorMessage });
      }
    });
  }
}
