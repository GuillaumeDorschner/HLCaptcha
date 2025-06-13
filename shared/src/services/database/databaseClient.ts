export interface DatabaseClient {
  close(): Promise<void>;

  findOneProject<T = any>(collection: string, projectId: Number): Promise<any>;
  findOneTask<T = any>(collection: string, projectId: Number, taskId: Number): Promise<any>;
  updateOneTask<T = any>(collection: string, projectId: Number, taskId: Number, update: object): Promise<void>;
  // find<T = any>(collection: string, query: object): Promise<T[]>;
  // findOne<T = any>(collection: string, query: object): Promise<T | null>;
  // insertOne<T = any>(collection: string, doc: T): Promise<void>;
  // insertMany<T = any>(collection: string, docs: T[]): Promise<void>;
  // updateOne(collection: string, filter: object, update: object): Promise<void>;
  // deleteMany(collection: string, filter: object): Promise<void>;
  // distinct<T = any>(collection: string, field: string, query: object): Promise<T[]>;
  // dropDatabase(): Promise<void>;
}
