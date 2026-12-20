import { z } from 'zod';

const schema = z.object({
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET must contain at least 32 characters'),
  ALLOWED_ORIGINS: z.string().default(''),
  AI_API_KEY: z.string().optional(),
  AI_BASE_URL: z.string().url().default('https://api.openai.com/v1'),
  AI_MODEL: z.string().min(1).default('gpt-4o-mini'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});
export type ServerEnv = z.infer<typeof schema>;
let cached: ServerEnv | undefined;
export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const result = schema.safeParse(process.env);
  if (!result.success) {
    const details = result.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    throw new Error(`Invalid server environment: ${details}`);
  }
  cached = result.data;
  return cached;
}
