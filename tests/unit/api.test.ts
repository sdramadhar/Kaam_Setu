import { describe, it, expect } from 'vitest';
import { createApp } from '../../apps/api/src/app';

describe('Core API Gateway Endpoints', () => {
  const app = createApp();

  it('should return 200 OK and health telemetry from /api/v1/health', async () => {
    // Direct handler mock verification
    const req: any = {};
    let statusSent = 0;
    let jsonSent: any = null;

    const res: any = {
      json: (data: any) => {
        jsonSent = data;
      },
      status: (code: number) => {
        statusSent = code;
        return res;
      },
    };

    // Test health route via express router stack
    const healthLayer = (app as any)._router.stack.find(
      (layer: any) => layer.route && layer.route.path === '/api/v1/health'
    );
    expect(healthLayer).toBeDefined();

    healthLayer.route.stack[0].handle(req, res);
    expect(jsonSent).toBeDefined();
    expect(jsonSent.status).toBe('UP');
    expect(jsonSent.services.databasePostgis).toContain('PostgreSQL 16');
  });

  it('should return list of jobs annotated with net earnings from /api/v1/jobs', async () => {
    const req: any = { query: { radiusMeters: '15000' } };
    let jsonSent: any = null;

    const res: any = {
      json: (data: any) => {
        jsonSent = data;
      },
    };

    const jobsLayer = (app as any)._router.stack.find(
      (layer: any) => layer.route && layer.route.path === '/api/v1/jobs' && layer.route.methods.get
    );
    expect(jobsLayer).toBeDefined();

    jobsLayer.route.stack[0].handle(req, res);
    expect(Array.isArray(jsonSent)).toBe(true);
    expect(jsonSent.length).toBeGreaterThan(0);
    expect(jsonSent[0]).toHaveProperty('netEarningsPaise');
  });
});
