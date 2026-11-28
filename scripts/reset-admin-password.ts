/**
 * Kaam Setu (काम सेतु) — Secure Administrator Password Reset CLI
 * Interactive, secure password update with PBKDF2-HMAC-SHA512 (100,000 iterations).
 * Usage: node --experimental-strip-types scripts/reset-admin-password.ts [email]
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import readline from 'readline';

const email = (process.argv[2] || 'founder@kaamsetu.in').toLowerCase().trim();
const adminFile = path.resolve(process.cwd(), 'packages/database/data/administrators.json');

if (!fs.existsSync(adminFile)) {
  console.error('[!] Error: Administrator registry file not found.');
  process.exit(1);
}

let admins: any[] = [];
try {
  admins = JSON.parse(fs.readFileSync(adminFile, 'utf-8'));
} catch (e) {
  console.error('[!] Error: Failed to parse administrator registry.');
  process.exit(1);
}

let admin = admins.find((a: any) => a.email.toLowerCase() === email);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

console.log('========================================================');
console.log(' Kaam Setu — Administrator Password Reset');
console.log(' Target Account:', email);
console.log('========================================================');

rl.question('Enter new administrator password (min 8 chars): ', (password) => {
  if (!password || password.length < 8) {
    console.error('\n[!] Error: Password must be at least 8 characters long.');
    rl.close();
    process.exit(1);
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');

  if (!admin) {
    // Provision new superadmin if not present
    admin = {
      id: `admin_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      email,
      fullName: 'Founder Administrator',
      role: 'SUPERADMIN',
      salt,
      passwordHash,
      mfaEnabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      provisionedBy: 'CLI_PASSWORD_RESET',
    };
    admins.push(admin);
    console.log('\n[✓] Administrator account provisioned successfully.');
  } else {
    admin.salt = salt;
    admin.passwordHash = passwordHash;
    admin.updatedAt = new Date().toISOString();
    console.log('\n[✓] Administrator password updated successfully.');
  }

  fs.writeFileSync(adminFile, JSON.stringify(admins, null, 2), 'utf-8');
  console.log('[✓] PBKDF2 salt and hash persisted securely to administrators registry.');
  console.log('[✓] Target Email:', email);
  console.log('[✓] Role: SUPERADMIN');
  console.log('You may now log in at: http://localhost:3001/admin/login');
  console.log('========================================================');

  rl.close();
});
