import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, '..');
const BACKUP_DIR = path.join(WORKSPACE_ROOT, 'backups');

const CONTAINER = process.env.KAAMSETU_PG_CONTAINER || 'kaamsetu-postgres';
const ADMIN_USER = process.env.KAAMSETU_PG_ADMIN || 'shramsetu';
const PROD_DB = process.env.KAAMSETU_PG_DB || 'kaamsetu_db';

function runDockerPsql(dbName, sql) {
  return execFileSync(
    'docker',
    ['exec', CONTAINER, 'psql', '-U', ADMIN_USER, '-d', dbName, '-t', '-A', '-c', sql],
    { encoding: 'utf8' }
  ).trim();
}

function createBackup(outputFile) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const target = outputFile || path.join(BACKUP_DIR, `${PROD_DB}-${new Date().toISOString().replace(/[:.]/g, '-')}.dump`);
  const dumpBuffer = execFileSync('docker', ['exec', CONTAINER, 'pg_dump', '-Fc', '-U', ADMIN_USER, PROD_DB]);
  fs.writeFileSync(target, dumpBuffer);
  return target;
}

function restoreBackup(dumpFile, targetDb) {
  const dumpBuffer = fs.readFileSync(dumpFile);
  runDockerPsql('postgres', `DROP DATABASE IF EXISTS "${targetDb}";`);
  runDockerPsql('postgres', `CREATE DATABASE "${targetDb}" OWNER "${ADMIN_USER}";`);
  runDockerPsql(targetDb, `CREATE EXTENSION IF NOT EXISTS postgis; CREATE EXTENSION IF NOT EXISTS vector; CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
  execFileSync(
    'docker',
    ['exec', '-i', CONTAINER, 'pg_restore', '-U', ADMIN_USER, '-d', targetDb, '--no-owner', '--role=' + ADMIN_USER],
    { input: dumpBuffer, stdio: ['pipe', 'pipe', 'pipe'] }
  );
}

function main() {
  const args = new Map();
  for (const a of process.argv.slice(2)) {
    const [k, v] = a.replace(/^--/, '').split('=');
    args.set(k, v ?? 'true');
  }
  const action = args.get('action') || 'drill';

  if (action === 'backup') {
    const out = createBackup(args.get('file'));
    console.log(JSON.stringify({ status: 'BACKUP_CREATED', file: out, bytes: fs.statSync(out).size }, null, 2));
    return;
  }

  if (action === 'restore') {
    const file = args.get('file');
    const targetDb = args.get('target-db');
    if (!file || !targetDb) throw new Error('--file=<path> and --target-db=<name> are required for restore.');
    if (targetDb === PROD_DB && args.get('confirm-overwrite') !== 'YES') {
      throw new Error('Refusing to overwrite live database without --confirm-overwrite=YES.');
    }
    restoreBackup(file, targetDb);
    console.log(JSON.stringify({ status: 'RESTORE_COMPLETED', targetDb, sourceFile: file }, null, 2));
    return;
  }

  // Isolated verification drill: backup -> restore to temp DB -> compare counts & GIST indexes -> cleanup
  const tempDump = path.join(BACKUP_DIR, 'drill_verify.dump');
  const testDb = 'kaamsetu_restore_test';
  try {
    createBackup(tempDump);
    restoreBackup(tempDump, testDb);

    const metricsSql = `
      SELECT
        (SELECT count(*) FROM information_schema.tables WHERE table_schema='public'),
        (SELECT count(*) FROM "Skill"),
        (SELECT count(*) FROM "AdministratorAccount"),
        (SELECT count(*) FROM "User"),
        (SELECT count(*) FROM pg_indexes WHERE schemaname='public' AND indexdef ILIKE '%USING gist%');
    `;
    const prodCounts = runDockerPsql(PROD_DB, metricsSql);
    const restoredCounts = runDockerPsql(testDb, metricsSql);

    if (prodCounts !== restoredCounts) {
      throw new Error(`Verification mismatch between ${PROD_DB} (${prodCounts}) and ${testDb} (${restoredCounts})`);
    }

    const [tables, skills, admins, users, gistIndexes] = restoredCounts.split('|').map(Number);
    console.log(
      JSON.stringify(
        {
          status: 'DRILL_VERIFIED',
          sourceDatabase: PROD_DB,
          isolatedRestoreTarget: testDb,
          verifiedCounts: { tables, skills, admins, users, gistIndexes },
        },
        null,
        2
      )
    );
  } finally {
    try {
      runDockerPsql('postgres', `DROP DATABASE IF EXISTS "${testDb}";`);
    } catch {}
    if (fs.existsSync(tempDump)) fs.unlinkSync(tempDump);
  }
}

main();
