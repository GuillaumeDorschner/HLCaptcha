import { Client } from '@opensearch-project/opensearch';
import { DatabaseClient } from './databaseClient';

export class OpenSearchClient implements DatabaseClient {
  private static client: Client;
  private db!: Client;

  private constructor() {}

  public static async getInstance(): Promise<any> {
    if (!OpenSearchClient.client) {
      if (!process.env.OPENSEARCH_PROTOCOL) {
        throw new Error('OPENSEARCH_PROTOCOL environment variable is not set');
      }
      const protocol = process.env.OPENSEARCH_PROTOCOL || 'http';

      if (!process.env.OPENSEARCH_USERNAME) {
        throw new Error('OPENSEARCH_USERNAME environment variable is not set');
      }
      const username = process.env.OPENSEARCH_USERNAME;

      if (!process.env.OPENSEARCH_PASSWORD) {
        throw new Error('OPENSEARCH_PASSWORD environment variable is not set');
      }
      const password = process.env.OPENSEARCH_PASSWORD;

      if (!process.env.OPENSEARCH_HOST) {
        throw new Error('OPENSEARCH_HOST environment variable is not set');
      }
      const host = process.env.OPENSEARCH_HOST || 'localhost';

      if (!process.env.OPENSEARCH_PORT) {
        throw new Error('OPENSEARCH_PORT environment variable is not set');
      }
      const port = process.env.OPENSEARCH_PORT || '9200';

      const node = `${protocol}://${host}:${port}`;
      const auth = username && password ? { username, password } : undefined;

      OpenSearchClient.client = new Client({
        node,
        auth,
        maxRetries: 5,
        requestTimeout: 6000, // 60 seconds
        ssl: {
          rejectUnauthorized: false, // Set to true in production with valid certificates
          // ca: fs.readFileSync('path/to/ca.crt'), // Uncomment if you have a CA certificate
        },
      });
    }
    return OpenSearchClient.client;
  }

  public async close(): Promise<void> {
    return;
  }

  public async findOneProject<T = any>(index: string, projectId: number): Promise<T | null> {
    const { body } = await OpenSearchClient.client.get({ index, id: projectId.toString() });
    return body._source as T;
  }

  public async findOneTask<T = any>(index: string, projectId: number, taskId: number): Promise<T | null> {
    const { body } = await OpenSearchClient.client.search({
      index,
      body: {
        query: {
          bool: {
            must: [{ term: { project: projectId } }, { term: { id: taskId } }],
          },
        },
        size: 1,
      },
    });
    const hit = body.hits.hits[0];
    return hit ? (hit._source as T) : null;
  }

  public async findTasksByProject<T = any>(index: string, projectId: number): Promise<T[]> {
    const { body } = await OpenSearchClient.client.search({
      index,
      body: {
        query: { term: { project: projectId } },
        size: 10000,
      },
    });
    return body.hits.hits.map((hit: any) => hit._source as T);
  }

  public async updateOneTask<T = any>(index: string, projectId: number, taskId: number, data: any): Promise<void> {
    await OpenSearchClient.client.update({
      index,
      id: `${projectId}-${taskId}`,
      body: {
        script: {
          source: 'ctx._source.annotations.add(params.annotation)',
          lang: 'painless',
          params: { annotation: data },
        },
      },
    });
  }

  public async insertOneProject<T = any>(index: string, project: any): Promise<any> {
    return OpenSearchClient.client.index({ index, id: project.id.toString(), body: project });
  }

  public async insertManyTasks<T = any>(index: string, tasks: any[]): Promise<any> {
    const operations: any[] = [];
    for (const task of tasks) {
      operations.push({ index: { _index: index, _id: task.id.toString() } });
      operations.push(task);
    }
    return OpenSearchClient.client.bulk({ body: operations });
  }

  public async insertOneGroundTrust<T = any>(index: string, taskId: any, resultGroundTrust: any): Promise<any> {
    return OpenSearchClient.client.index({
      index,
      id: taskId.toString(),
      body: { groundTruth: resultGroundTrust },
    });
  }

  public async findReadyGTTasks<T = any>(index: string, thresholdBeforeVerify: number): Promise<T[]> {
    const { body } = await OpenSearchClient.client.search({
      index,
      body: {
        query: {
          bool: {
            must_not: { exists: { field: 'groundTruth' } },
            filter: { exists: { field: `annotations.${thresholdBeforeVerify - 1}` } },
          },
        },
        size: 10000,
      },
    });
    return body.hits.hits.map((hit: any) => hit._source as T);
  }

  public async deleteManyTasks<T = any>(index: string, taskIdsToRemove: any[]): Promise<void> {
    const operations = taskIdsToRemove.map((id: any) => ({ delete: { _index: index, _id: id.toString() } }));
    await OpenSearchClient.client.bulk({ body: operations });
  }

  public async deleteManyTaskObjectId<T = any>(index: string, taskObjectIdsToRemove: any[]): Promise<void> {
    const operations = taskObjectIdsToRemove.map((id: any) => ({ delete: { _index: index, _id: id.toString() } }));
    await OpenSearchClient.client.bulk({ body: operations });
  }

  public async notFinishProjectId<T = any>(index: string): Promise<any[]> {
    const { body } = await OpenSearchClient.client.search({
      index,
      body: {
        size: 0,
        aggs: {
          unfinished: { terms: { field: 'project', size: 10000 } },
        },
        query: { bool: { must_not: { exists: { field: 'groundTruth' } } } },
      },
    });

    // optional chaining: si une étape renvoie undefined → on coupe la chaîne
    // nullish coalescing: si le résultat est null ou undefined → on retourne []
    // return body.aggregations?.unfinished?.buckets.map((b: any) => b.key) ?? [];
    console.log('Unfinished projects:', body);
    return [];
  }

  public async dropDatabase(): Promise<void> {
    await OpenSearchClient.client.indices.delete({ index: '_all' });
  }
}
