import { createApp } from './app.ts';
import {
  checkInfrastructureHealth,
  closeDatabaseConnections,
  isPostgresRequired,
  isRedisRequired,
  loadWorkspaceEnv,
} from '../../../packages/database/src/client.ts';

loadWorkspaceEnv();

function parsePort(value: string | undefined, fallback: number): number {
  if (!value) return fallback;

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value "${value}". Expected an integer between 1 and 65535.`);
  }
  return port;
}

async function bootstrap() {
  const PORT = parsePort(process.env.PORT, 4000);
  const infra = await checkInfrastructureHealth();
  console.log('[Kaam Setu API Infrastructure]', JSON.stringify(infra));

  if (isPostgresRequired() && !infra.postgres.connected) {
    console.error('[FATAL] REQUIRE_POSTGRES=true but PostgreSQL/PostGIS is unavailable:', infra.postgres.error);
    process.exit(1);
  }
  if (isRedisRequired() && !infra.redis.connected) {
    console.error('[FATAL] REQUIRE_REDIS=true but Redis is unavailable:', infra.redis.error);
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`[Kaam Setu API Gateway] Running on port ${PORT}`);
    console.log(`[Health Endpoint] http://127.0.0.1:${PORT}/api/v1/health`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await closeDatabaseConnections();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[FATAL] Failed to start Kaam Setu API Gateway:', err);
  process.exit(1);
});
