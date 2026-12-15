import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getPrismaClient,
  getPgPool,
  closeDatabaseConnections,
  loadWorkspaceEnv,
} from '../packages/database/src/client.ts';
import type { SkillCategory, UserRole, VerificationStatus } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(WORKSPACE_ROOT, 'packages', 'database', 'data');

const LEGACY_SEED_USER_IDS = new Set([
  'usr-ramesh-01',
  'usr-suresh-02',
  'emp-vikram-01',
  'emp-sneha-03',
  'admin-01',
]);

const CANONICAL_SKILLS: Array<{ code: SkillCategory; categoryTag: string; minWagePaise: number; nameEn: string }> = [
  { code: 'ELECTRICIAN', categoryTag: 'ELECTRICAL', minWagePaise: 70000, nameEn: 'Electrician' },
  { code: 'PLUMBER', categoryTag: 'MAINTENANCE', minWagePaise: 65000, nameEn: 'Plumber' },
  { code: 'CARPENTER', categoryTag: 'CONSTRUCTION', minWagePaise: 70000, nameEn: 'Carpenter' },
  { code: 'MASON', categoryTag: 'CONSTRUCTION', minWagePaise: 75000, nameEn: 'Mason' },
  { code: 'PAINTER', categoryTag: 'CONSTRUCTION', minWagePaise: 60000, nameEn: 'Painter' },
  { code: 'CONSTRUCTION_HELPER', categoryTag: 'CONSTRUCTION', minWagePaise: 50000, nameEn: 'Construction Helper' },
  { code: 'WELDER', categoryTag: 'INDUSTRIAL', minWagePaise: 75000, nameEn: 'Welder' },
  { code: 'MECHANIC', categoryTag: 'MAINTENANCE', minWagePaise: 68000, nameEn: 'Mechanic' },
  { code: 'DRIVER', categoryTag: 'TRANSPORT', minWagePaise: 65000, nameEn: 'Driver' },
  { code: 'HOUSEKEEPING', categoryTag: 'DOMESTIC', minWagePaise: 45000, nameEn: 'Housekeeping Worker' },
  { code: 'GARDENER', categoryTag: 'MAINTENANCE', minWagePaise: 50000, nameEn: 'Gardener' },
  { code: 'SECURITY_WORKER', categoryTag: 'OPERATIONS', minWagePaise: 55000, nameEn: 'Security Worker' },
  { code: 'DELIVERY_WORKER', categoryTag: 'LOGISTICS', minWagePaise: 55000, nameEn: 'Delivery Worker' },
  { code: 'COOK', categoryTag: 'DOMESTIC', minWagePaise: 55000, nameEn: 'Cook' },
  { code: 'AGRICULTURAL_WORKER', categoryTag: 'AGRICULTURE', minWagePaise: 45000, nameEn: 'Agricultural Worker' },
  { code: 'WAREHOUSE_WORKER', categoryTag: 'LOGISTICS', minWagePaise: 55000, nameEn: 'Warehouse Worker' },
  { code: 'GENERAL_LABOUR', categoryTag: 'GENERAL', minWagePaise: 50000, nameEn: 'General Labour' },
  { code: 'TECHNICIAN', categoryTag: 'TECHNICAL', minWagePaise: 70000, nameEn: 'AC & Appliance Technician' },
];

function readJsonArray<T = Record<string, unknown>>(fileName: string): T[] {
  const fullPath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(fullPath)) return [];
  const raw = fs.readFileSync(fullPath, 'utf8').trim();
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

function isSyntheticTestPhone(phone: unknown): boolean {
  const digits = String(phone || '').replace(/\D/g, '').slice(-10);
  return digits.startsWith('90000');
}

function normalizePhone10(phone: unknown): string {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function mapUserRole(role: unknown): UserRole {
  const r = String(role || 'WORKER').toUpperCase();
  const allowed = new Set([
    'GUEST',
    'WORKER',
    'SKILLED_PROFESSIONAL',
    'INDIVIDUAL_EMPLOYER',
    'CONTRACTOR',
    'BUSINESS_EMPLOYER',
    'ENTERPRISE_OWNER',
    'ORGANIZATION_MANAGER',
    'SITE_SUPERVISOR',
    'NGO_PARTNER',
    'TRAINING_PARTNER',
    'SUPPORT_AGENT',
    'VERIFICATION_OFFICER',
    'DISPUTE_MEDIATOR',
    'FINANCE_CONTROLLER',
    'SYSTEM_ADMIN',
    'SECURITY_AUDITOR',
    'SUPER_ADMIN',
  ]);
  if (r === 'SUPERADMIN') return 'SUPER_ADMIN';
  return (allowed.has(r) ? r : 'WORKER') as UserRole;
}

function mapVerification(status: unknown): VerificationStatus {
  const s = String(status || 'NOT_SUBMITTED').toUpperCase();
  const allowed = new Set(['NOT_SUBMITTED', 'PENDING_REVIEW', 'VERIFIED', 'REJECTED', 'EXPIRED', 'REQUIRES_ADDITIONAL_INFO']);
  return (allowed.has(s) ? s : 'NOT_SUBMITTED') as VerificationStatus;
}

function backupLegacyDataFiles(): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(WORKSPACE_ROOT, 'backups', `pre-migration-${stamp}`);
  fs.mkdirSync(backupDir, { recursive: true });
  for (const file of fs.readdirSync(DATA_DIR)) {
    if (file.endsWith('.json')) {
      fs.copyFileSync(path.join(DATA_DIR, file), path.join(backupDir, file));
    }
  }
  return backupDir;
}

async function main() {
  loadWorkspaceEnv();
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  const includeSeeds = args.has('--include-legacy-seeds');

  const admins = readJsonArray<Record<string, unknown>>('administrators.json');
  const users = readJsonArray<Record<string, unknown>>('users.json');
  const employers = readJsonArray<Record<string, unknown>>('employer_profiles.json');
  const workers = readJsonArray<Record<string, unknown>>('worker_profiles.json');

  const eligibleUsers = users.filter((u) => {
    const id = String(u.id || '');
    if (!id) return false;
    if (!includeSeeds && LEGACY_SEED_USER_IDS.has(id)) return false;
    if (isSyntheticTestPhone(u.phoneNumber)) return false;
    return true;
  });

  const eligibleUserIds = new Set(eligibleUsers.map((u) => String(u.id)));
  const eligibleEmployers = employers.filter((e) => eligibleUserIds.has(String(e.userId || '')));
  const eligibleWorkers = workers.filter((w) => eligibleUserIds.has(String(w.userId || '')));

  const skippedUsers = users.length - eligibleUsers.length;

  console.log(
    JSON.stringify(
      {
        mode: dryRun ? 'DRY_RUN' : 'LIVE_MIGRATION',
        includeLegacySeeds: includeSeeds,
        sourceCounts: {
          administrators: admins.length,
          usersTotal: users.length,
          usersEligible: eligibleUsers.length,
          usersSkippedSyntheticOrSeed: skippedUsers,
          employerProfilesEligible: eligibleEmployers.length,
          workerProfilesEligible: eligibleWorkers.length,
          canonicalSkills: CANONICAL_SKILLS.length,
        },
      },
      null,
      2
    )
  );

  if (dryRun) {
    console.log('[DRY_RUN] Validation succeeded. No database changes were executed.');
    await closeDatabaseConnections();
    return;
  }

  const backupPath = backupLegacyDataFiles();
  console.log(`[BACKUP] Pre-migration snapshot saved to: ${backupPath}`);

  const prisma = getPrismaClient();
  const pool = getPgPool();
  if (!prisma || !pool) {
    throw new Error('PostgreSQL connection is not configured in DATABASE_URL.');
  }

  // 1. Seed canonical Skill taxonomy (reference catalog only - zero fake workers)
  let skillsUpserted = 0;
  for (const s of CANONICAL_SKILLS) {
    await prisma.skill.upsert({
      where: { code: s.code },
      update: { categoryTag: s.categoryTag, minimumWageFloorPaise: s.minWagePaise },
      create: {
        code: s.code,
        categoryTag: s.categoryTag,
        minimumWageFloorPaise: s.minWagePaise,
        translations: {
          create: [{ locale: 'en', name: s.nameEn }],
        },
      },
    });
    skillsUpserted++;
  }

  // 2. Migrate genuine administrator accounts (preserving PBKDF2 password hashes & salts)
  let adminsMigrated = 0;
  for (const adm of admins) {
    const email = String(adm.email || '').trim().toLowerCase();
    const id = String(adm.id || '');
    if (!email || !id || !adm.passwordHash || !adm.salt) continue;

    await prisma.administratorAccount.upsert({
      where: { email },
      update: {
        fullName: String(adm.fullName || 'Kaam Setu Administrator'),
        role: String(adm.role || 'SUPERADMIN'),
        passwordHash: String(adm.passwordHash),
        salt: String(adm.salt),
        mfaEnabled: Boolean(adm.mfaEnabled),
      },
      create: {
        id,
        email,
        fullName: String(adm.fullName || 'Kaam Setu Administrator'),
        role: String(adm.role || 'SUPERADMIN'),
        passwordHash: String(adm.passwordHash),
        salt: String(adm.salt),
        mfaEnabled: Boolean(adm.mfaEnabled),
        isActive: true,
        isSuspended: false,
      },
    });
    adminsMigrated++;
  }

  // 3. Migrate genuine Users + EmployerProfiles + WorkerProfiles
  let usersMigrated = 0;
  let employersMigrated = 0;
  let workersMigrated = 0;

  for (const u of eligibleUsers) {
    const id = String(u.id);
    const phone = normalizePhone10(u.phoneNumber);
    if (!phone || phone.length < 10) continue;

    await prisma.user.upsert({
      where: { phoneNumber: phone },
      update: {
        fullName: String(u.fullName || 'Kaam Setu User'),
        preferredLanguage: String(u.preferredLanguage || 'en'),
        primaryRole: mapUserRole(u.primaryRole),
        isActive: u.isActive !== false,
        isSuspended: Boolean(u.isSuspended),
        onboardingCompleted: Boolean(u.onboardingCompleted),
      },
      create: {
        id,
        phoneNumber: phone,
        fullName: String(u.fullName || 'Kaam Setu User'),
        preferredLanguage: String(u.preferredLanguage || 'en'),
        primaryRole: mapUserRole(u.primaryRole),
        isActive: u.isActive !== false,
        isSuspended: Boolean(u.isSuspended),
        onboardingCompleted: Boolean(u.onboardingCompleted),
      },
    });
    usersMigrated++;
  }

  for (const emp of eligibleEmployers) {
    const userId = String(emp.userId || '');
    if (!userId) continue;
    await prisma.employerProfile.upsert({
      where: { userId },
      update: {
        employerType: String(emp.employerType || 'INDIVIDUAL'),
        businessName: emp.businessName ? String(emp.businessName) : null,
        industry: emp.industry ? String(emp.industry) : null,
        verificationStatus: mapVerification(emp.verificationStatus),
        totalHiresCount: Number(emp.totalHiresCount || 0),
      },
      create: {
        id: String(emp.id || `emp_${userId}`),
        userId,
        employerType: String(emp.employerType || 'INDIVIDUAL'),
        businessName: emp.businessName ? String(emp.businessName) : null,
        industry: emp.industry ? String(emp.industry) : null,
        verificationStatus: mapVerification(emp.verificationStatus),
        totalHiresCount: Number(emp.totalHiresCount || 0),
      },
    });
    employersMigrated++;
  }

  for (const w of eligibleWorkers) {
    const userId = String(w.userId || '');
    if (!userId) continue;
    const loc = (w.currentLocation || w.homeLocation) as { latitude?: number; longitude?: number } | undefined;
    const lat = typeof loc?.latitude === 'number' ? loc.latitude : null;
    const lng = typeof loc?.longitude === 'number' ? loc.longitude : null;
    const occ = String(w.primaryOccupation || 'GENERAL_LABOUR').toUpperCase() as SkillCategory;
    const skillCodes = Array.isArray(w.skills) ? w.skills.map((s) => String(s)) : [occ];

    await prisma.workerProfile.upsert({
      where: { userId },
      update: {
        headline: String(w.headline || 'Skilled Worker'),
        primaryOccupation: occ,
        experienceYears: Number(w.experienceYears || 1),
        dailyRateExpectedPaise: Number(w.dailyRateExpectedPaise || 60000),
        hourlyRateExpectedPaise: w.hourlyRateExpectedPaise ? Number(w.hourlyRateExpectedPaise) : null,
        serviceRadiusMeters: Number(w.serviceRadiusMeters || 5000),
        latitude: lat,
        longitude: lng,
        skillCodes,
        locationConsentGranted: lat !== null && lng !== null,
        isAvailableNow: Boolean(w.isAvailableNow),
        verificationStatus: mapVerification(w.verificationStatus),
        verifiedBadge: Boolean(w.verifiedBadge),
        profileCompletionScore: Number(w.profileCompletionScore || 40),
      },
      create: {
        id: String(w.id || `wp_${userId}`),
        userId,
        headline: String(w.headline || 'Skilled Worker'),
        primaryOccupation: occ,
        experienceYears: Number(w.experienceYears || 1),
        dailyRateExpectedPaise: Number(w.dailyRateExpectedPaise || 60000),
        hourlyRateExpectedPaise: w.hourlyRateExpectedPaise ? Number(w.hourlyRateExpectedPaise) : null,
        serviceRadiusMeters: Number(w.serviceRadiusMeters || 5000),
        latitude: lat,
        longitude: lng,
        skillCodes,
        locationConsentGranted: lat !== null && lng !== null,
        isAvailableNow: Boolean(w.isAvailableNow),
        verificationStatus: mapVerification(w.verificationStatus),
        verifiedBadge: Boolean(w.verifiedBadge),
        profileCompletionScore: Number(w.profileCompletionScore || 40),
      },
    });
    workersMigrated++;
  }

  // Verify live PostgreSQL table counts
  const [dbSkills, dbAdmins, dbUsers, dbEmployers, dbWorkers, dbJobs, dbBookings] = await Promise.all([
    prisma.skill.count(),
    prisma.administratorAccount.count(),
    prisma.user.count(),
    prisma.employerProfile.count(),
    prisma.workerProfile.count(),
    prisma.job.count(),
    prisma.booking.count(),
  ]);

  console.log(
    JSON.stringify(
      {
        status: 'MIGRATION_COMPLETED',
        migrated: {
          skillsUpserted,
          adminsMigrated,
          usersMigrated,
          employersMigrated,
          workersMigrated,
        },
        postgresVerificationCounts: {
          skills: dbSkills,
          administrators: dbAdmins,
          users: dbUsers,
          employerProfiles: dbEmployers,
          workerProfiles: dbWorkers,
          jobs: dbJobs,
          bookings: dbBookings,
        },
      },
      null,
      2
    )
  );

  await closeDatabaseConnections();
}

main().catch(async (err) => {
  console.error('[Migration Error]', err);
  await closeDatabaseConnections();
  process.exit(1);
});
