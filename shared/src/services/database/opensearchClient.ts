import { Client } from '@opensearch-project/opensearch';
import { DatabaseClient } from './databaseClient';

export class OpenSearchClient implements DatabaseClient {
  private static rawClient: Client;
  private static instance: OpenSearchClient;
  private client: Client;

  private constructor() {
    this.client = OpenSearchClient.rawClient;
  }

  public static async getInstance(): Promise<any> {
    if (!OpenSearchClient.rawClient) {
      if (!process.env.OPENSEARCH_PROTOCOL) {
        throw new Error('OPENSEARCH_PROTOCOL environment variable is not set');
      }

      if (!process.env.OPENSEARCH_USERNAME) {
        throw new Error('OPENSEARCH_USERNAME environment variable is not set');
      }

      if (!process.env.OPENSEARCH_PASSWORD) {
        throw new Error('OPENSEARCH_PASSWORD environment variable is not set');
      }

      if (!process.env.OPENSEARCH_HOST) {
        throw new Error('OPENSEARCH_HOST environment variable is not set');
      }

      if (!process.env.OPENSEARCH_PORT) {
        throw new Error('OPENSEARCH_PORT environment variable is not set');
      }

      const { OPENSEARCH_PROTOCOL, OPENSEARCH_USERNAME, OPENSEARCH_PASSWORD, OPENSEARCH_HOST, OPENSEARCH_PORT } =
        process.env;

      const node = `${OPENSEARCH_PROTOCOL}://${OPENSEARCH_HOST}:${OPENSEARCH_PORT}`;
      const auth = { username: OPENSEARCH_USERNAME, password: OPENSEARCH_PASSWORD };

      OpenSearchClient.rawClient = new Client({
        node,
        auth,
        maxRetries: 5,
        requestTimeout: 6000, // 6 s
        ssl: {
          rejectUnauthorized: false, // Set to true in production with valid certificates
          // ca: fs.readFileSync('path/to/ca.crt'), // Uncomment if you have a CA certificate
        },
      });
    }

    if (!OpenSearchClient.instance) {
      OpenSearchClient.instance = new OpenSearchClient();
      await OpenSearchClient.instance.ensureIndeces();
    }

    return OpenSearchClient.instance;
  }

  public async close(): Promise<void> {
    return;
  }

  private async ensureIndeces(): Promise<void> {
    if (!(await this.client.indices.exists({ index: 'projects' })).body) {
      await this.client.indices.create({
        index: 'projects',
        body: {
          mappings: {
            properties: {
              id: { type: 'keyword' },
              title: { type: 'text' },
              created_at: { type: 'date' },
            },
          },
        },
      });
    }

    if (!(await this.client.indices.exists({ index: 'tasks' })).body) {
      await this.client.indices.create({
        index: 'tasks',
        body: {
          mappings: {
            properties: {
              id: { type: 'keyword' },
              project: { type: 'keyword' },
              started_at: { type: 'date' },
              created_at: { type: 'date' },
            },
          },
        },
      });
    }
    console.log('ensureIndeces() done');
  }

  public async findOneProjectID<T = any>(index: string, projectId: number): Promise<(T & { _id: string }) | null> {
    const resp = await this.client.get({ index, id: projectId.toString() }, { ignore: [404] });
    if (!resp.body.found) return null;

    const source = resp.body._source as T;
    return {
      _id: resp.body._id,
      ...source,
    };
  }

  public async findOneProject<T = any>(index: string, projectId: number): Promise<T | null> {
    const resp = await this.client.get(
      {
        index,
        id: projectId.toString(),
      },
      {
        ignore: [404],
      },
    );

    if (!resp.body.found) {
      return null;
    }

    return resp.body._source as T;
  }

  public async findOneTask<T = any>(index: string, projectId: number, taskId: number): Promise<T | null> {
    const { body } = await this.client.search({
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
    const { body } = await this.client.search({
      index,
      body: {
        query: { term: { project: projectId } },
        size: 10000,
        sort: [{ created_at: { order: 'asc' } }, { id: { order: 'asc' } }],
      },
    });
    return body.hits.hits.map((hit: any) => hit._source as T);
  }

  public async updateOneTask<T = any>(index: string, projectId: number, taskId: number, data: any): Promise<void> {
    await this.client.updateByQuery({
      index,
      body: {
        query: {
          bool: {
            must: [{ term: { project: projectId } }, { term: { id: taskId } }],
          },
        },
        script: {
          lang: 'painless',
          source: `
            if (ctx._source.annotations == null) {
              ctx._source.annotations = [];
            }
            ctx._source.annotations.add(params.annotation);
            if (ctx._source.total_annotations != null) {
              ctx._source.total_annotations += 1;
            }
          `,
          params: { annotation: data },
        },
      },
    });
  }

  public async insertOneProject<T = any>(index: string, project: any): Promise<any> {
    const resp = await this.client.index({
      index,
      id: project.id.toString(),
      body: project,
    });
    return resp.body._id;
  }

  public async insertManyTasks<T = any>(index: string, tasks: any[]): Promise<any> {
    const operations: any[] = [];
    for (const task of tasks) {
      operations.push({ index: { _index: index, _id: task.id.toString() } });
      operations.push(task);
    }
    return this.client.bulk({ body: operations });
  }

  public async insertOneGroundTrust<T = any>(index: string, taskId: string, resultGroundTrust: any): Promise<any> {
    return this.client.update({
      index,
      id: taskId,
      body: {
        doc: {
          ground_truth: resultGroundTrust,
        },
      },
    });
  }

  public async findReadyGTTasks<T = any>(index: string, thresholdBeforeVerify: number): Promise<T[]> {
    const { body } = await this.client.search({
      index,
      size: 10000,
      body: {
        query: {
          bool: {
            must_not: {
              exists: { field: 'ground_truth' },
            },
            filter: {
              range: {
                total_annotations: {
                  gt: thresholdBeforeVerify - 1,
                },
              },
            },
          },
        },
        sort: [{ created_at: { order: 'asc' } }, { id: { order: 'asc' } }],
      },
    });

    return body.hits.hits.map((hit: any) => ({
      _id: hit._id,
      ...hit._source,
    }));
  }

  public async deleteManyTasks<T = any>(index: string, taskIdsToRemove: any[]): Promise<void> {
    const operations = taskIdsToRemove.map((id: any) => ({ delete: { _index: index, _id: id.toString() } }));
    await this.client.bulk({ body: operations });
  }

  public async deleteManyTaskObjectId<T = any>(index: string, taskObjectIdsToRemove: any[]): Promise<void> {
    const operations = taskObjectIdsToRemove.map((id: any) => ({ delete: { _index: index, _id: id.toString() } }));
    await this.client.bulk({ body: operations });
  }

  public async notFinishProjectId(index: string): Promise<number[]> {
    const resp = await this.client.search({
      index,
      body: {
        size: 0,
        query: { bool: { must_not: { exists: { field: 'ground_truth' } } } },
        aggs: {
          unfinished: { terms: { field: 'project', size: 10000 } },
        },
        sort: [{ created_at: { order: 'asc' } }, { id: { order: 'asc' } }],
      },
    });

    const aggs = (resp.body.aggregations as { unfinished?: TermsAggregation }) ?? {};
    const buckets = aggs.unfinished?.buckets ?? [];

    return buckets.map((b) => Number(b.key));
  }

  public async dropDatabase(): Promise<void> {
    await this.client.indices.delete({
      index: '_all',
      expand_wildcards: 'all',
      ignore_unavailable: true,
    });
    await this.ensureIndeces();
    console.log('dropDatabase() done');
  }
}

export interface TermsBucket {
  key: string;
  doc_count_error_upper_bound?: number;
  sum_other_doc_count?: number;
  doc_count?: number;
}

export interface TermsAggregation {
  buckets: TermsBucket[];
}
