import { MongoClient, Db, Collection, Document } from 'mongodb';

export class MongoHandler {
  private client: MongoClient;
  private db?: Db;

  constructor(private dbName: string) {
    console.log('MongoHandler constructor');
    this.client = new MongoClient(``);
  }

  async connect(): Promise<void> {
    console.log('🔌 Connecting to MongoDB...');
    await this.client.connect();
    this.db = this.client.db(this.dbName);
    console.log('✅ MongoDB connected');
  }

  getCollection<T extends Document>(name: string): Collection<T> {
    if (!this.db) throw new Error('MongoDB not connected');
    return this.db.collection<T>(name);
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.connect(); // ensure connected
      await this.db?.command({ ping: 1 });
      return true;
    } catch (e) {
      console.error('❌ MongoDB health check failed:', e);
      return false;
    }
  }

  async close(): Promise<void> {
    await this.client.close();
    console.log('🔌 MongoDB disconnected');
  }
}

// import mongoose, { Connection, Model, Schema, Document } from 'mongoose';

// // --- INTERFACES ---
// interface IUser extends Document {
//   id: string;
//   score: number;
//   tasks: string[];
// }

// interface ITask extends Document {
//   id: string;
//   lead_time: number;
//   result: Record<string, unknown>;
//   draft_id: number;
//   parent_prediction?: string;
//   parent_annotation?: string;
//   started_at?: Date;
//   unique_id: string;
//   project: string;
//   annotations: string[];
// }

// interface ICampagne extends Document {
//   id: string;
//   title: string;
//   description: string;
//   label_config: string; // XML as string
//   tasks: string[];
//   GTtasks: string[];
//   expert_instruction?: string;
//   show_instruction?: boolean;
//   show_skip_button?: boolean;
//   enable_empty_annotation?: boolean;
//   show_annotation_history?: boolean;
//   reveal_preannotation_interactively?: boolean;
//   show_collab_predictions?: boolean;
//   maximum_annotations?: number;
//   color?: string;
//   control_weights?: Record<string, unknown>;
// }

// interface IAnnotation extends Document {
//   id: string;
//   data: Record<string, unknown>;
//   user_id: string;
//   task_id: string;
// }

// // --- SCHEMAS ---
// const UserSchema = new Schema<IUser>(
//   {
//     id: { type: String, required: true, unique: true },
//     score: { type: Number, required: true, default: 0 },
//     tasks: [{ type: String }],
//   },
//   { collection: 'User', timestamps: true },
// );

// const AnnotationSchema = new Schema<IAnnotation>(
//   {
//     id: { type: String, required: true },
//     data: { type: Schema.Types.Mixed },
//     user_id: { type: String, required: true },
//     task_id: { type: String, required: true },
//   },
//   { collection: 'Annotation', timestamps: true },
// );

// const TaskSchema = new Schema<ITask>(
//   {
//     id: { type: String, required: true },
//     lead_time: { type: Number, required: false },
//     result: { type: Schema.Types.Mixed },
//     draft_id: { type: Number, required: false },
//     parent_prediction: { type: String },
//     parent_annotation: { type: String },
//     started_at: { type: Date },
//     unique_id: { type: String, required: true },
//     project: { type: String, required: true },
//     annotations: [{ type: String }],
//   },
//   { collection: 'Task', timestamps: true },
// );

// const CampagneSchema = new Schema<ICampagne>(
//   {
//     id: { type: String, required: true, unique: true },
//     title: { type: String, required: true },
//     description: { type: String, required: false },
//     label_config: { type: String, required: false },
//     tasks: [{ type: String }],
//     GTtasks: [{ type: String }],
//     expert_instruction: { type: String },
//     show_instruction: { type: Boolean },
//     show_skip_button: { type: Boolean },
//     enable_empty_annotation: { type: Boolean },
//     show_annotation_history: { type: Boolean },
//     reveal_preannotation_interactively: { type: Boolean },
//     show_collab_predictions: { type: Boolean },
//     maximum_annotations: { type: Number },
//     color: { type: String },
//     control_weights: { type: Schema.Types.Mixed },
//   },
//   { collection: 'Campagne', timestamps: true },
// );

// // --- Models ---
// let UserModel: Model<IUser>;
// let CampagneModel: Model<ICampagne>;
// let TaskModel: Model<ITask>;
// let AnnotationModel: Model<IAnnotation>;

// /**
//  * MongoHandler
//  * A simple wrapper around the Mongoose connection and data models.
//  */

// export class MongoHandler {
//   private static instance: MongoHandler;
//   private connection!: Connection;

//   private constructor() {}

//   public static async get(): Promise<MongoHandler> {
//     if (!MongoHandler.instance) {
//       MongoHandler.instance = new MongoHandler();
//       await MongoHandler.instance.connect();
//     }
//     return MongoHandler.instance;
//   }

//   private async connect() {
//     const uri = `mongodb://${process.env.DOMAIN}:${process.env.MONGO_DB_PORT}/${process.env.MONGO_DB_NAME}`;

//     if (!this.connection || mongoose.connection.readyState === 0) {
//       await mongoose.connect(uri);
//       this.connection = mongoose.connection;
//       console.log('[MongoHandler] Connected');
//     }
//   }

//   public getModel(name: string, schema: mongoose.Schema) {
//     if (mongoose.models[name]) {
//       return mongoose.models[name];
//     }
//     return mongoose.model(name, schema);
//   }

//   // public async find<T>(modelName: string, schema: mongoose.Schema, query = {}): Promise<T[]> {
//   //   const model = this.getModel(modelName, schema);
//   //   return model.find(query).lean();
//   // }

//   // public async add<T>(modelName: string, schema: mongoose.Schema, data: T): Promise<T> {
//   //   const model = this.getModel(modelName, schema);
//   //   return model.create(data);
//   // }

//   public async update(modelName: string, schema: mongoose.Schema, query = {}, data = {}) {
//     const model = this.getModel(modelName, schema);
//     return model.updateMany(query, data);
//   }

//   public async delete(modelName: string, schema: mongoose.Schema, query = {}) {
//     const model = this.getModel(modelName, schema);
//     return model.deleteMany(query);
//   }

//   public async healthCheck(): Promise<boolean> {
//     try {
//       return true;
//       // await this.connection.db.admin().ping();
//       // return true;
//     } catch (err) {
//       console.error('[MongoHandler] Health check failed:', err);
//       return false;
//     }
//   }
// }
