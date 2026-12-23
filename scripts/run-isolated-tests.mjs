import { spawnSync } from 'node:child_process';

const testFiles = [
  'tests/unit/core_engine.test.mjs',
  'tests/unit/auth_security.test.mjs',
  'tests/unit/marketplace_engine.test.mjs',
  'tests/unit/geospatial_tracking.test.mjs',
];

const res = spawnSync(
  process.execPath,
  ['--experimental-strip-types', '--test', ...testFiles],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      KAAMSETU_SKIP_DOTENV: 'true',
    },
  },
);

process.exit(res.status ?? 1);
