/**
 * Kaam Setu (काम सेतु) — Administrator Account Provisioning CLI
 * Creates an administrator with hashed credentials and granular RBAC.
 * Usage: node --experimental-strip-types scripts/bootstrap-admin.ts <email> <role> <fullName>
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const VALID_ROLES = [
  'SUPERADMIN',
  'OPERATIONS_ADMIN',
  'WORKER_VERIFICATION_OFFICER',
  'FINANCE_ADMIN',
  'SAFETY_MODERATOR',
  'SUPPORT_ADMIN',
  'ANALYST',
];

const email = process.argv[2];
const role = (process.argv[3] || 'SUPERADMIN').toUpperCase();
const fullName = process.argv[4] || 'Kaam Setu Admin';

if (!email || !email.includes('@')) {
  console.error('Error: Please provide a valid administrator email.');
  console.error('Usage: node --experimental-strip-types scripts/bootstrap-admin.ts <email> <role> <fullName>');
  process.exit(1);
}

if (!VALID_ROLES.includes(role)) {
  console.error(`Error: Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`);
  process.exit(1);
}

// Generate secure salt and hash password
const salt = crypto.randomBytes(16).toString('hex');
const defaultPassword = 'AdminSecret@' + crypto.randomInt(100000, 999999);
const passwordHash = crypto.pbkdf2Sync(defaultPassword, salt, 100000, 64, 'sha512').toString('hex');

const adminRecord = {
  id: `admin_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
  email,
  fullName,
  role,
  salt,
  passwordHash,
  mfaEnabled: true,
  createdAt: new Date().toISOString(),
  provisionedBy: 'CLI_BOOTSTRAP',
};

const dataDir = path.resolve(process.cwd(), 'packages/database/data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const adminFile = path.join(dataDir, 'administrators.json');
let admins: any[] = [];
if (fs.existsSync(adminFile)) {
  try {
    admins = JSON.parse(fs.readFileSync(adminFile, 'utf-8'));
  } catch (e) {
    admins = [];
  }
}

// Check for existing admin
const existingIndex = admins.findIndex((a: any) => a.email === email);
if (existingIndex >= 0) {
  admins[existingIndex] = adminRecord;
  console.log(`[✓] Updated existing administrator account: ${email}`);
} else {
  admins.push(adminRecord);
  console.log(`[✓] Successfully provisioned new administrator: ${email}`);
}

fs.writeFileSync(adminFile, JSON.stringify(admins, null, 2), 'utf-8');

console.log('========================================================');
console.log(' Administrator Credentials Provisioned:');
console.log(` • Email:    ${email}`);
console.log(` • Role:     ${role}`);
console.log(` • Temp Pass:${defaultPassword}`);
console.log(' Store these credentials securely. Prompt for password rotation on first login.');
console.log('========================================================');
