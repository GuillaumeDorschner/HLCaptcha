import { MongoClient, Db, ObjectId } from 'mongodb';
import { DatabaseClient } from './databaseClient';

export class MongoDBClient implements DatabaseClient {
  private static client: MongoClient;
  private db!: Db;

  constructor() {}

  public static async getInstance(): Promise<any> {
    if (!MongoDBClient.client) {
      if (!process.env.MONGO_INITDB_ROOT_USERNAME) {
        throw new Error('MONGO_INITDB_ROOT_USERNAME environment variable is not set');
      }

      if (!process.env.MONGO_INITDB_ROOT_PASSWORD) {
        throw new Error('MONGO_INITDB_ROOT_PASSWORD environment variable is not set');
      }

      if (!process.env.MONGO_HOST) {
        throw new Error('MONGO_HOST environment variable is not set');
      }

      if (!process.env.MONGO_PORT) {
        throw new Error('MONGO_PORT environment variable is not set');
      }

      MongoDBClient.client = new MongoClient(
        `mongodb://${process.env.MONGO_INITDB_ROOT_USERNAME}:${process.env.MONGO_INITDB_ROOT_PASSWORD}@${process.env.MONGO_HOST}:${process.env.MONGO_PORT}`,
      );
      await MongoDBClient.client.connect();
    }

    const instance = new MongoDBClient(); // fresh new wrapper instance
    instance.db = MongoDBClient.client.db(process.env.MONGO_INITDB_DATABASE);
    return instance;
  }

  public async close(): Promise<void> {
    await MongoDBClient.client.close();
  }

  public async findOneProjectID<T = any>(collection: string, projectId: number): Promise<any> {
    return this.db.collection(collection).findOne({ id: Number(projectId) });
  }

  public async findOneProject<T = any>(collection: string, projectId: number): Promise<any> {
    return this.db.collection(collection).findOne({ id: Number(projectId) });
  }

  public async findOneTask<T = any>(collection: string, projectId: number, taskId: number): Promise<any> {
    return this.db.collection(collection).findOne({ project: Number(projectId), id: Number(taskId) });
  }

  public async findTasksByProject<T = any>(collection: string, projectId: number): Promise<any[]> {
    return this.db
      .collection(collection)
      .find({ project: Number(projectId) })
      .toArray();
  }

  public async updateOneTask<T = any>(collection: string, projectId: number, taskId: number, data: any): Promise<void> {
    // TODO rename to push task
    await this.db.collection(collection).updateOne({ project: Number(projectId), id: Number(taskId) }, {
      $push: { annotations: data },
    } as any);
  }

  public async insertOneProject<T = any>(collection: string, project: any): Promise<ObjectId | string> {
    const res = await this.db.collection(collection).insertOne(project);
    return res.insertedId;
  }

  public async insertManyTasks<T = any>(collection: string, tasks: any[]): Promise<void> {
    await this.db.collection(collection).insertMany(tasks);
  }

  public async insertOneGroundTrust<T = any>(collection: string, taskId: any, resultGroundTrust: any): Promise<void> {
    await this.db.collection(collection).insertOne({
      _id: taskId,
      groundTruth: {
        resultGroundTrust,
      },
    });
  }

  public async findReadyGTTasks<T = any>(collection: string, thresholdBeforeVerify: number): Promise<any[]> {
    return this.db
      .collection(collection)
      .find({
        groundTruth: null,
        [`annotations.${thresholdBeforeVerify - 1}`]: { $exists: true },
      })
      .toArray();
  }

  public async deleteManyTasks<T = any>(collection: string, taskIdsToRemove: any[]): Promise<void> {
    await this.db.collection(collection).deleteMany({ id: { $in: taskIdsToRemove } });
  }

  public async deleteManyTaskObjectId<T = any>(collection: string, taskObjectIdsToRemove: ObjectId[]): Promise<void> {
    await this.db.collection(collection).deleteMany({ _id: { $in: taskObjectIdsToRemove } });
  }

  public async notFinishProjectId<T = any>(collection: string): Promise<any[]> {
    return this.db.collection(collection).distinct('project', {
      groundTruth: null,
    });
  }

  public async dropDatabase(): Promise<void> {
    await this.db.dropDatabase();
  }
}

// // import { MongoClient, Db, Collection, Document } from 'mongodb';

// // // import mongoose, { Connection, Model, Schema, Document } from 'mongoose';

// // // // --- INTERFACES ---
// // // interface IUser extends Document {
// // //   id: string;
// // //   score: number;
// // //   tasks: string[];
// // // }

// // // interface ITask extends Document {
// // //   id: string;
// // //   lead_time: number;
// // //   result: Record<string, unknown>;
// // //   draft_id: number;
// // //   parent_prediction?: string;
// // //   parent_annotation?: string;
// // //   started_at?: Date;
// // //   unique_id: string;
// // //   project: string;
// // //   annotations: string[];
// // // }

// // // interface ICampagne extends Document {
// // //   id: string;
// // //   title: string;
// // //   description: string;
// // //   label_config: string; // XML as string
// // //   tasks: string[];
// // //   GTtasks: string[];
// // //   expert_instruction?: string;
// // //   show_instruction?: boolean;
// // //   show_skip_button?: boolean;
// // //   enable_empty_annotation?: boolean;
// // //   show_annotation_history?: boolean;
// // //   reveal_preannotation_interactively?: boolean;
// // //   show_collab_predictions?: boolean;
// // //   maximum_annotations?: number;
// // //   color?: string;
// // //   control_weights?: Record<string, unknown>;
// // // }

// // // interface IAnnotation extends Document {
// // //   id: string;
// // //   data: Record<string, unknown>;
// // //   user_id: string;
// // //   task_id: string;
// // // }

// // // // --- SCHEMAS ---
// // // const UserSchema = new Schema<IUser>(
// // //   {
// // //     id: { type: String, required: true, unique: true },
// // //     score: { type: Number, required: true, default: 0 },
// // //     tasks: [{ type: String }],
// // //   },
// // //   { collection: 'User', timestamps: true },
// // // );

// // // const AnnotationSchema = new Schema<IAnnotation>(
// // //   {
// // //     id: { type: String, required: true },
// // //     data: { type: Schema.Types.Mixed },
// // //     user_id: { type: String, required: true },
// // //     task_id: { type: String, required: true },
// // //   },
// // //   { collection: 'Annotation', timestamps: true },
// // // );

// // // const TaskSchema = new Schema<ITask>(
// // //   {
// // //     id: { type: String, required: true },
// // //     lead_time: { type: Number, required: false },
// // //     result: { type: Schema.Types.Mixed },
// // //     draft_id: { type: Number, required: false },
// // //     parent_prediction: { type: String },
// // //     parent_annotation: { type: String },
// // //     started_at: { type: Date },
// // //     unique_id: { type: String, required: true },
// // //     project: { type: String, required: true },
// // //     annotations: [{ type: String }],
// // //   },
// // //   { collection: 'Task', timestamps: true },
// // // );

// // // const CampagneSchema = new Schema<ICampagne>(
// // //   {
// // //     id: { type: String, required: true, unique: true },
// // //     title: { type: String, required: true },
// // //     description: { type: String, required: false },
// // //     label_config: { type: String, required: false },
// // //     tasks: [{ type: String }],
// // //     GTtasks: [{ type: String }],
// // //     expert_instruction: { type: String },
// // //     show_instruction: { type: Boolean },
// // //     show_skip_button: { type: Boolean },
// // //     enable_empty_annotation: { type: Boolean },
// // //     show_annotation_history: { type: Boolean },
// // //     reveal_preannotation_interactively: { type: Boolean },
// // //     show_collab_predictions: { type: Boolean },
// // //     maximum_annotations: { type: Number },
// // //     color: { type: String },
// // //     control_weights: { type: Schema.Types.Mixed },
// // //   },
// // //   { collection: 'Campagne', timestamps: true },
// // // );

// // // // --- Models ---
// // // let UserModel: Model<IUser>;
// // // let CampagneModel: Model<ICampagne>;
// // // let TaskModel: Model<ITask>;
// // // let AnnotationModel: Model<IAnnotation>;

// // // /**
// // //  * MongoHandler
// // //  * A simple wrapper around the Mongoose connection and data models.
// // //  */

// // // export class MongoHandler {
// // //   private static instance: MongoHandler;
// // //   private connection!: Connection;

// // //   private constructor() {}

// // //   public static async get(): Promise<MongoHandler> {
// // //     if (!MongoHandler.instance) {
// // //       MongoHandler.instance = new MongoHandler();
// // //       await MongoHandler.instance.connect();
// // //     }
// // //     return MongoHandler.instance;
// // //   }

// // //   private async connect() {
// // //     const uri = `mongodb://${process.env.DOMAIN}:${process.env.MONGO_PORT}/${process.env.MONGO_DB_NAME}`;

// // //     if (!this.connection || mongoose.connection.readyState === 0) {
// // //       await mongoose.connect(uri);
// // //       this.connection = mongoose.connection;
// // //       console.log('[MongoHandler] Connected');
// // //     }
// // //   }

// // //   public getModel(name: string, schema: mongoose.Schema) {
// // //     if (mongoose.models[name]) {
// // //       return mongoose.models[name];
// // //     }
// // //     return mongoose.model(name, schema);
// // //   }

// // //   // public async find<T>(modelName: string, schema: mongoose.Schema, query = {}): Promise<T[]> {
// // //   //   const model = this.getModel(modelName, schema);
// // //   //   return model.find(query).lean();
// // //   // }

// // //   // public async add<T>(modelName: string, schema: mongoose.Schema, data: T): Promise<T> {
// // //   //   const model = this.getModel(modelName, schema);
// // //   //   return model.create(data);
// // //   // }

// // //   public async update(modelName: string, schema: mongoose.Schema, query = {}, data = {}) {
// // //     const model = this.getModel(modelName, schema);
// // //     return model.updateMany(query, data);
// // //   }

// // //   public async delete(modelName: string, schema: mongoose.Schema, query = {}) {
// // //     const model = this.getModel(modelName, schema);
// // //     return model.deleteMany(query);
// // //   }

// // //   public async healthCheck(): Promise<boolean> {
// // //     try {
// // //       return true;
// // //       // await this.connection.db.admin().ping();
// // //       // return true;
// // //     } catch (err) {
// // //       console.error('[MongoHandler] Health check failed:', err);
// // //       return false;
// // //     }
// // //   }
// // // }
