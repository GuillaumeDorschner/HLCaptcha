export interface DatabaseClient {
  close(): Promise<void>;
  findOneProjectID<T = any>(collection: string, projectId: Number): Promise<any>;
  findOneProject<T = any>(collection: string, projectId: Number): Promise<any>;
  findOneTask<T = any>(collection: string, projectId: Number, taskId: Number): Promise<any>;
  findTasksByProject<T = any>(collection: string, projectId: Number): Promise<any[]>;
  updateOneTask<T = any>(collection: string, projectId: Number, taskId: Number, data: any): Promise<void>;
  insertOneProject<T = any>(collection: string, project: any): Promise<any>;
  insertManyTasks<T = any>(collection: string, tasks: any[]): Promise<any>;
  insertOneGroundTrust<T = any>(collection: string, taskId: any, resultGroundTrust: any): Promise<any>;
  findReadyGTTasks<T = any>(collection: string, thresholdBeforeVerify: number): Promise<any[]>;
  deleteManyTasks<T = any>(collection: string, taskIdsToRemove: any[]): Promise<void>;
  deleteManyTaskObjectId<T = any>(collection: string, taskObjectIdsToRemove: any[]): Promise<void>;
  notFinishProjectId<T = any>(collection: string): Promise<any[]>;
  dropDatabase<T = any>(): Promise<void>;
}
