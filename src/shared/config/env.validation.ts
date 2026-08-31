import Joi from 'joi';

const schema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().port().default(3001),
  APP_TIMEZONE: Joi.string().default('Asia/Jakarta'),
  DATABASE_URL: Joi.string().required(),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default('8h'),
  RABBITMQ_URL: Joi.string().uri().required(),
  RMQ_ATTENDANCE_QUEUE: Joi.string().default('attendance.events'),
  RMQ_MONITORING_QUEUE: Joi.string().default('monitoring.events'),
  CORS_ORIGINS: Joi.string().default('http://localhost:3000,http://localhost:5173'),
  FIREBASE_PROJECT_ID: Joi.string().allow('').optional(),
  FIREBASE_STORAGE_BUCKET: Joi.string().allow('').optional(),
  FIREBASE_SERVICE_ACCOUNT_BASE64: Joi.string().allow('').optional(),
});

export function validateEnvironment(config: Record<string, unknown>) {
  const { error, value } = schema.validate(config, { allowUnknown: true, abortEarly: false });
  if (error) throw new Error(`Environment validation failed: ${error.message}`);
  return value as Record<string, unknown>;
}
