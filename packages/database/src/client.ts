import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import pg from 'pg';
import { Redis } from 'ioredis';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, '../../..');

let envLoaded = false;

/**
 * Loads root .env variables when not already provided by process environment.
 */
export function loadWorkspaceEnv(): void {
  if (envLoaded) return;
  envLoaded = true;
  if (process.env.KAAMSETU_SKIP_DOTENV === 'true') return;
  const envPath = path.join(WORKSPACE_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadWorkspaceEnv();

export function isPostgresActive(): boolean {
  if (process.env.KAAMSETU_SKIP_DOTENV === 'true') return false;
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('postgres'));
}

export function isPostgresRequired(): boolean {
  if (process.env.KAAMSETU_SKIP_DOTENV === 'true') return false;
  return process.env.REQUIRE_POSTGRES === 'true';
}

export function isRedisActive(): boolean {
  if (process.env.KAAMSETU_SKIP_DOTENV === 'true') return false;
  return Boolean(process.env.REDIS_URL && process.env.REDIS_URL.startsWith('redis'));
}

export function isRedisRequired(): boolean {
  if (process.env.KAAMSETU_SKIP_DOTENV === 'true') return false;
  return process.env.REQUIRE_REDIS === 'true';
}

let prismaSingleton: PrismaClient | null = null;
let poolSingleton: pg.Pool | null = null;
let redisSingleton: Redis | null = null;

export function getPrismaClient(): PrismaClient | null {
  if (!isPostgresActive()) return null;
  if (!prismaSingleton) {
    prismaSingleton = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
  }
  return prismaSingleton;
}

export function getPgPool(): pg.Pool | null {
  if (!isPostgresActive()) return null;
  if (!poolSingleton) {
    poolSingleton = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: Number(process.env.PG_POOL_MAX || 20),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
    poolSingleton.on('error', (err) => {
      console.error('[Kaam Setu Postgres Pool Error]', err.message);
    });
  }
  return poolSingleton;
}

export function getRedisClient(): Redis | null {
  if (!isRedisActive()) return null;
  if (!redisSingleton) {
    redisSingleton = new Redis(process.env.REDIS_URL as string, {
      maxRetriesPerRequest: 2,
      connectTimeout: 5000,
      enableReadyCheck: true,
      lazyConnect: false,
    });
    redisSingleton.on('error', (err) => {
      console.error('[Kaam Setu Redis Error]', err.message);
    });
  }
  return redisSingleton;
}

export async function closeDatabaseConnections(): Promise<void> {
  const tasks: Promise<unknown>[] = [];
  if (prismaSingleton) {
    tasks.push(prismaSingleton.$disconnect().catch(() => {}));
    prismaSingleton = null;
  }
  if (poolSingleton) {
    tasks.push(poolSingleton.end().catch(() => {}));
    poolSingleton = null;
  }
  if (redisSingleton) {
    tasks.push(redisSingleton.quit().catch(() => redisSingleton?.disconnect()));
    redisSingleton = null;
  }
  await Promise.all(tasks);
}

export interface InfrastructureHealthStatus {
  postgres: {
    configured: boolean;
    required: boolean;
    connected: boolean;
    status: string;
    postgisVersion?: string;
    latencyMs?: number;
    tableCount?: number;
    error?: string;
  };
  redis: {
    configured: boolean;
    required: boolean;
    connected: boolean;
    status: string;
    latencyMs?: number;
    error?: string;
  };
}

export async function checkInfrastructureHealth(): Promise<InfrastructureHealthStatus> {
  const result: InfrastructureHealthStatus = {
    postgres: {
      configured: isPostgresActive(),
      required: isPostgresRequired(),
      connected: false,
      status: isPostgresActive() ? 'DISCONNECTED' : 'NOT_CONFIGURED_TEST_FALLBACK',
    },
    redis: {
      configured: isRedisActive(),
      required: isRedisRequired(),
      connected: false,
      status: isRedisActive() ? 'DISCONNECTED' : 'NOT_CONFIGURED_TEST_FALLBACK',
    },
  };

  const pool = getPgPool();
  if (pool) {
    const t0 = performance.now();
    try {
      const res = await pool.query<{ postgis_version: string; table_count: string }>(
        `SELECT PostGIS_Version() AS postgis_version,
                (SELECT count(*)::text FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE') AS table_count`
      );
      result.postgres = {
        ...result.postgres,
        connected: true,
        status: 'OPERATIONAL_POSTGRES_POSTGIS',
        postgisVersion: res.rows[0]?.postgis_version || 'unknown',
        tableCount: Number(res.rows[0]?.table_count || 0),
        latencyMs: Number((performance.now() - t0).toFixed(2)),
      };
    } catch (err: any) {
      result.postgres.error = err?.message || 'PostgreSQL connection failed';
      result.postgres.status = 'UNHEALTHY_POSTGRES_ERROR';
    }
  }

  const redis = getRedisClient();
  if (redis) {
    const t0 = performance.now();
    try {
      const pong = await redis.ping();
      result.redis = {
        ...result.redis,
        connected: pong === 'PONG',
        status: pong === 'PONG' ? 'OPERATIONAL_REDIS' : `UNEXPECTED_${pong}`,
        latencyMs: Number((performance.now() - t0).toFixed(2)),
      };
    } catch (err: any) {
      result.redis.error = err?.message || 'Redis connection failed';
      result.redis.status = 'UNHEALTHY_REDIS_ERROR';
    }
  }

  return result;
}
