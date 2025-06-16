import { DatabaseClient } from './databaseClient';
import { MongoDBClient } from './mongoClient';
// import { OpenSearchClient } from './opensearchClient';

export enum DbType {
  Mongo = 'mongodb',
  OpenSearch = 'opensearch',
}

export class DatabaseFactory {
  public static async createClient(): Promise<DatabaseClient> {
    const type = (process.env.DB_TYPE || '').toLowerCase();
    switch (type) {
      case DbType.Mongo:
        return await MongoDBClient.getInstance();
      // case DbType.OpenSearch:
      //   return OpenSearchClient.getInstance();
      default:
        throw new Error(`Unsupported DB_TYPE "${type}", expected "mongodb" or "opensearch"`);
    }
  }
}
