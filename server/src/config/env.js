const { z } = require('zod');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET minimal 16 karakter.'),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  GEO_RADIUS_METERS: z.coerce.number().int().positive().default(120),
  MAX_UPLOAD_MB: z.coerce.number().positive().default(3),
  PUBLIC_BASE_URL: z.string().default('http://localhost:4000'),
});

const env = envSchema.parse(process.env);

module.exports = { env };
