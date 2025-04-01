import mongoose, { Connection, Model, Schema, Document } from 'mongoose';

// Example usage
// import { MongoHandler } from './mongoHandler';
// const mongoHandler = MongoHandler.getInstance();
// await mongoHandler.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/mydb');
// const user = await mongoHandler.userModel.findOne({ id: 'someUserId' });
// console.log(user);

// --- INTERFACES ---
interface IUser extends Document {
  id: string;
  score: number;
  tasks: string[];
}

interface ICampagne extends Document {
  id: string;
  title: string;
  description: string;
  label_config: string; // XML as string
  tasks: string[];
  GTtasks: string[];
  expert_instruction?: string;
  show_instruction?: boolean;
  show_skip_button?: boolean;
  enable_empty_annotation?: boolean;
  show_annotation_history?: boolean;
  reveal_preannotation_interactively?: boolean;
  show_collab_predictions?: boolean;
  maximum_annotations?: number;
  color?: string;
  control_weights?: Record<string, unknown>;
}

interface ITask extends Document {
  id: string;
  lead_time: number;
  result: Record<string, unknown>;
  draft_id: number;
  parent_prediction?: string;
  parent_annotation?: string;
  started_at?: Date;
  unique_id: string;
  project: string;
  annotations: string[];
}

interface IAnnotation extends Document {
  id: string;
  data: Record<string, unknown>;
  user_id: string;
  task_id: string;
}

// --- SCHEMAS ---
const UserSchema = new Schema<IUser>(
  {
    id: { type: String, required: true },
    score: { type: Number, required: true, default: 0 },
    tasks: [{ type: String }],
  },
  { collection: 'User', timestamps: true },
);

const CampagneSchema = new Schema<ICampagne>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: false },
    label_config: { type: String, required: false },
    tasks: [{ type: String }],
    GTtasks: [{ type: String }],
    expert_instruction: { type: String },
    show_instruction: { type: Boolean },
    show_skip_button: { type: Boolean },
    enable_empty_annotation: { type: Boolean },
    show_annotation_history: { type: Boolean },
    reveal_preannotation_interactively: { type: Boolean },
    show_collab_predictions: { type: Boolean },
    maximum_annotations: { type: Number },
    color: { type: String },
    control_weights: { type: Schema.Types.Mixed },
  },
  { collection: 'Campagne', timestamps: true },
);

const TaskSchema = new Schema<ITask>(
  {
    id: { type: String, required: true },
    lead_time: { type: Number, required: false },
    result: { type: Schema.Types.Mixed },
    draft_id: { type: Number, required: false },
    parent_prediction: { type: String },
    parent_annotation: { type: String },
    started_at: { type: Date },
    unique_id: { type: String, required: true },
    project: { type: String, required: true },
    annotations: [{ type: String }],
  },
  { collection: 'Task', timestamps: true },
);

const AnnotationSchema = new Schema<IAnnotation>(
  {
    id: { type: String, required: true },
    data: { type: Schema.Types.Mixed },
    user_id: { type: String, required: true },
    task_id: { type: String, required: true },
  },
  { collection: 'Annotation', timestamps: true },
);

// --- Models ---
let UserModel: Model<IUser>;
let CampagneModel: Model<ICampagne>;
let TaskModel: Model<ITask>;
let AnnotationModel: Model<IAnnotation>;

/**
 * MongoHandler
 * A simple wrapper around the Mongoose connection and data models.
 */
export class MongoHandler {
  private static _instance: MongoHandler;
  private _connection!: Connection;

  public constructor() {}

  public static getInstance(): MongoHandler {
    if (!this._instance) {
      this._instance = new MongoHandler();
    }
    return this._instance;
  }

  public async connect(mongoUri: string): Promise<void> {
    if (!mongoUri) {
      throw new Error('MongoDB connection string not provided!');
    }

    if (this._connection && this._connection.readyState === 1) {
      console.log('[MongoHandler] Already connected.');
      return;
    }

    try {
      await mongoose.connect(mongoUri, {});
      this._connection = mongoose.connection;
      this._connection.once('open', () => {
        console.log('[MongoHandler] Connected to MongoDB:', mongoUri);
      });

      UserModel = mongoose.model<IUser>('User', UserSchema);
      CampagneModel = mongoose.model<ICampagne>('Campagne', CampagneSchema);
      TaskModel = mongoose.model<ITask>('Task', TaskSchema);
      AnnotationModel = mongoose.model<IAnnotation>('Annotation', AnnotationSchema);
    } catch (error) {
      console.error('[MongoHandler] Connection Error:', error);
      throw error;
    }
  }

  // --- Health check ---
  public async healthCheck(): Promise<boolean> {
    if (!this._connection) {
      console.error('[MongoHandler] No MongoDB connection initialized.');
      return false;
    }

    try {
      const admin = this._connection?.db?.admin();
      const status = await admin?.ping();
      console.log('[MongoHandler] Health check status:', status);
      return true;
    } catch (error) {
      console.error('[MongoHandler] Health check failed:', error);
      return false;
    }
  }

  // --- Getter ---
  public get userModel(): Model<IUser> {
    if (!UserModel) {
      throw new Error('UserModel not initialized. Did you forget to call connect()?');
    }
    return UserModel;
  }

  public get campagneModel(): Model<ICampagne> {
    if (!CampagneModel) {
      throw new Error('CampagneModel not initialized. Did you forget to call connect()?');
    }
    return CampagneModel;
  }

  public get taskModel(): Model<ITask> {
    if (!TaskModel) {
      throw new Error('TaskModel not initialized. Did you forget to call connect()?');
    }
    return TaskModel;
  }

  public get annotationModel(): Model<IAnnotation> {
    if (!AnnotationModel) {
      throw new Error('AnnotationModel not initialized. Did you forget to call connect()?');
    }
    return AnnotationModel;
  }
}
