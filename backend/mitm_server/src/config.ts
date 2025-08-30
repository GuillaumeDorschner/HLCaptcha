import { z } from 'zod';

const envSchema = z.object({
  MITM_PORT: z
    .string()
    .transform((val) => Number(val))
    .default('3000'),
  MITM_WS_PORT: z
    .string()
    .transform((val) => Number(val))
    .default('4000'),

  REDIS_HOST: z.string(),
  REDIS_PORT: z.string().transform((val) => Number(val)),
  REDIS_PASSWORD: z.string().optional(),

  MONGO_HOST: z.string(),
  MONGO_PORT: z.string().transform((val) => Number(val)),
  MONGO_INITDB_ROOT_USERNAME: z.string(),
  MONGO_INITDB_ROOT_PASSWORD: z.string(),
  MONGO_INITDB_DATABASE: z.string(),
  DOMAIN: z.string(),

  DB_TYPE: z.enum(['mongodb', 'opensearch']),

  CONSENSUS_ENGINE_PORT: z.string().transform((val) => Number(val)),
  CONSENSUS_ENGINE_VERSION: z.string().default('v1'),

  OIDC_SECRET: z.string().min(32, 'OIDC_SECRET must be at least 32 characters'),

  LABELSTUDIO_PORT: z
    .string()
    .transform((val) => Number(val))
    .default('8080'),

  JOBS_THRESHOLD_BEFORE_GT: z
    .string()
    .transform((val) => Number(val))
    .default('50'),
});

export const config = envSchema.parse(process.env);

export const MITM_PORT = config.MITM_PORT;
export const MITM_WS_PORT = config.MITM_WS_PORT;
export const REDIS = {
  host: config.REDIS_HOST,
  port: config.REDIS_PORT,
  password: config.REDIS_PASSWORD,
};
export const MONGO = {
  uri: `mongodb://${config.MONGO_INITDB_ROOT_USERNAME}:${config.MONGO_INITDB_ROOT_PASSWORD}@${config.MONGO_HOST}:${config.MONGO_PORT}`,
  database: config.MONGO_INITDB_DATABASE,
};
export const DOMAIN = config.DOMAIN;
export const CONSENSUS = {
  host: config.DOMAIN,
  port: config.CONSENSUS_ENGINE_PORT,
  version: config.CONSENSUS_ENGINE_VERSION,
};
export const DB_TYPE = config.DB_TYPE;
// export const JOBS_THRESHOLD_BEFORE_GT = config.JOBS_THRESHOLD_BEFORE_GT;
export const AUTH = {
  oidcSecret: config.OIDC_SECRET,
};
export const LABELSTUDIO_PORT = config.LABELSTUDIO_PORT;
