import mongoose, { Connection, Model, Schema, Document } from 'mongoose';

// --- INTERFACES ---
interface IUser extends Document {
  id: string;
  score: number;
  tasks: string[];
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

interface IAnnotation extends Document {
  id: string;
  data: Record<string, unknown>;
  user_id: string;
  task_id: string;
}

// --- SCHEMAS ---
const UserSchema = new Schema<IUser>(
  {
    id: { type: String, required: true, unique: true },
    score: { type: Number, required: true, default: 0 },
    tasks: [{ type: String }],
  },
  { collection: 'User', timestamps: true },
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

const CampagneSchema = new Schema<ICampagne>(
  {
    id: { type: String, required: true, unique: true },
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
  private static instance: MongoHandler;
  private static isConnected = false;

  public models: Record<string, Model<any>> = {};

  private constructor() {
    console.log(`mongodb://${process.env.DOMAIN}:${process.env.MONGO_DB_PORT}/${process.env.MONGO_DB_NAME}`);
    // this.models['user'] = connection.model('User', UserSchema);
    // this.models['campagne'] = connection.model('Campagne', CampagneSchema);
    // this.models['task'] = connection.model('Task', TaskSchema);
    // this.models['annotation'] = connection.model('Annotation', AnnotationSchema);
  }

  public static async get(): Promise<MongoHandler> {
    console.log(`mongodb://${process.env.DOMAIN}:${process.env.MONGO_DB_PORT}/${process.env.MONGO_DB_NAME}`);
    if (!MongoHandler.instance) {
      const mongoUri = `mongodb://${process.env.DOMAIN}:${process.env.MONGO_DB_PORT}/${process.env.MONGO_DB_NAME}`;
      if (!this.isConnected) {
        await mongoose.connect(mongoUri);
        this.isConnected = true;
        console.log('[MongoHandler] Connected to MongoDB');
      }
      MongoHandler.instance = new MongoHandler(mongoose.connection);
    }
    return MongoHandler.instance;
  }

  // Utilisation très simple : mongoHandler.find('user', {id: '1234'})
  public async find(collection: string, query: Record<string, unknown> = {}) {
    return this.models[collection].find(query).lean().exec();
  }

  // Insert simple : mongoHandler.insert('user', {id: '1234', score: 10})
  public async insert(collection: string, data: Record<string, unknown>) {
    return this.models[collection].create(data);
  }

  // Update simple : mongoHandler.update('user', {id: '1234'}, {score: 20})
  public async update(collection: string, query: Record<string, unknown>, data: Record<string, unknown>) {
    return this.models[collection].updateMany(query, data);
  }

  // Delete simple : mongoHandler.delete('user', {id: '1234'})
  public async delete(collection: string, query: Record<string, unknown>) {
    return this.models[collection].deleteMany(query);
  }

  public async healthCheck(): Promise<boolean> {
    try {
      await this.connection.db.admin().ping();
      return true;
    } catch (err) {
      console.error('[MongoHandler] Health check failed:', err);
      return false;
    }
  }
}
