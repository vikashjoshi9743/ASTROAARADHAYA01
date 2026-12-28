import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import {
  FESTIVAL_PLACEMENTS,
  type FestivalPlacement,
} from '../api/_lib/validation.js';

/**
 * Dev-only safety guard: refuses to initialize local file storage in production/Vercel.
 */
export function assertDevelopmentOnly(): void {
  if (
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1' ||
    process.env.VERCEL_ENV === 'production'
  ) {
    throw new Error(
      'Local JSON festival storage is strictly disabled outside local development.'
    );
  }
}

export const LOCAL_DATA_DIR = path.resolve(process.cwd(), '.local-data');
export const LOCAL_UPLOADS_DIR = path.resolve(LOCAL_DATA_DIR, 'uploads');
const FESTIVALS_FILE = path.resolve(LOCAL_DATA_DIR, 'festivals.json');
const ADMIN_FILE = path.resolve(LOCAL_DATA_DIR, 'admin.json');

const BCRYPT_ROUNDS = 12;

export interface LocalFestivalRecord {
  id: number;
  festival_name_en: string;
  festival_name_hi: string | null;
  title_en: string | null;
  title_hi: string | null;
  subtitle_en: string | null;
  subtitle_hi: string | null;
  image_url: string | null;
  start_date: string;
  end_date: string;
  placements: FestivalPlacement[];
  priority: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

interface FestivalsFileShape {
  nextId: number;
  offers: LocalFestivalRecord[];
}

export interface LocalAdminRecord {
  id: number;
  email: string;
  password_hash: string;
  is_active: 0 | 1;
  created_at: string;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isRealCalendarDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

const optionalNullableString = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { message: `Must be at most ${max} characters.` })
    .transform((v) => (v.length === 0 ? null : v))
    .nullable()
    .optional()
    .transform((v) => (v === undefined ? null : v));

/**
 * In local dev, allow:
 * - empty / null (text-only banner)
 * - https:// external URLs
 * - /api/local-uploads/<safe-filename> local uploads
 * - /src/assets/images/<safe-filename> built-in project artwork
 */
const devImageUrlSchema = z
  .string()
  .trim()
  .max(2048, { message: 'Image URL is too long.' })
  .refine(
    (val) => {
      if (val === '') return true;
      if (/^\/api\/local-uploads\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val)) {
        return !val.includes('..');
      }
      if (/^\/src\/assets\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val)) {
        return !val.includes('..');
      }
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    {
      message:
        'Image URL must be an https:// URL, a local upload path, or left empty.',
    }
  )
  .transform((val) => (val === '' ? null : val))
  .nullable()
  .optional()
  .transform((val) => (val === undefined ? null : val));

export const localFestivalPayloadSchema = z
  .object({
    festival_name_en: z
      .string()
      .trim()
      .min(1, 'English festival name is required.')
      .max(255, 'English festival name must be at most 255 characters.'),
    festival_name_hi: optionalNullableString(255),
    title_en: optionalNullableString(500),
    title_hi: optionalNullableString(500),
    subtitle_en: optionalNullableString(2000),
    subtitle_hi: optionalNullableString(2000),
    image_url: devImageUrlSchema,
    start_date: z.string().trim().refine(isRealCalendarDate, {
      message: 'Date must be a valid calendar date in YYYY-MM-DD format.',
    }),
    end_date: z.string().trim().refine(isRealCalendarDate, {
      message: 'Date must be a valid calendar date in YYYY-MM-DD format.',
    }),
    placements: z
      .array(z.enum(FESTIVAL_PLACEMENTS))
      .max(FESTIVAL_PLACEMENTS.length)
      .transform((arr) => Array.from(new Set(arr)))
      .default(['strip', 'home']),
    priority: z.coerce.number().int().min(-1000).max(1000).default(0),
    is_published: z
      .union([z.boolean(), z.literal(0), z.literal(1)])
      .transform((val) => val === true || val === 1)
      .default(false),
  })
  .refine((data) => data.end_date >= data.start_date, {
    message: 'end_date must be on or after start_date.',
    path: ['end_date'],
  });

export type LocalFestivalInput = z.infer<typeof localFestivalPayloadSchema>;

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  assertDevelopmentOnly();
  ensureDir(path.dirname(filePath));
  const tmpPath = `${filePath}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function createInitialSeed(): FestivalsFileShape {
  const nowIso = new Date().toISOString();
  return {
    nextId: 2,
    offers: [
      {
        id: 1,
        festival_name_en: '31 Dec 2026 · New Year Special',
        festival_name_hi: '31 दिसंबर 2026 · नव वर्ष विशेष',
        title_en: 'Welcome 2027 With Personal Clarity',
        title_hi: 'नव वर्ष 2027 की शुरुआत स्पष्टता और विश्वास के साथ',
        subtitle_en:
          'Close 2026 peacefully with a private 1-on-1 Varshphal, marriage timing, love & career guidance reading. Year-end WhatsApp slots are open.',
        subtitle_hi:
          '2026 को शांत मन से विदा करें। 2027 वर्षफल, विवाह समय, प्रेम व करियर पर निजी 1-ऑन-1 मार्गदर्शन—ईयर-एंड WhatsApp स्लॉट उपलब्ध।',
        image_url: '/src/assets/images/festival-nye-2026-banner.webp',
        start_date: '2026-12-25',
        end_date: '2027-01-01',
        placements: [...FESTIVAL_PLACEMENTS],
        priority: 10,
        is_published: true,
        created_at: nowIso,
        updated_at: nowIso,
      },
    ],
  };
}

function readFestivalsFile(): FestivalsFileShape {
  assertDevelopmentOnly();
  ensureDir(LOCAL_DATA_DIR);
  if (!fs.existsSync(FESTIVALS_FILE)) {
    const seed = createInitialSeed();
    writeJsonAtomic(FESTIVALS_FILE, seed);
    return seed;
  }

  try {
    const raw = fs.readFileSync(FESTIVALS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<FestivalsFileShape>;
    const offers = Array.isArray(parsed.offers) ? parsed.offers : [];
    const maxId = offers.reduce((acc, item) => Math.max(acc, Number(item.id) || 0), 0);
    const nextId = Math.max(Number(parsed.nextId) || 1, maxId + 1);
    return { nextId, offers };
  } catch {
    throw new Error('Could not read local festivals JSON file.');
  }
}

export function listLocalFestivalsForAdmin(): LocalFestivalRecord[] {
  const { offers } = readFestivalsFile();
  return [...offers].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    if (b.updated_at !== a.updated_at) return b.updated_at.localeCompare(a.updated_at);
    return b.id - a.id;
  });
}

export function listLocalFestivalsPublic(
  todayIst: string,
  placement?: FestivalPlacement
): LocalFestivalRecord[] {
  const { offers } = readFestivalsFile();
  return offers
    .filter((item) => {
      if (!item.is_published) return false;
      if (item.start_date > todayIst || item.end_date < todayIst) return false;
      if (placement && !item.placements.includes(placement)) return false;
      return true;
    })
    .sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return b.id - a.id;
    });
}

export function getLocalFestivalById(id: number): LocalFestivalRecord | null {
  const { offers } = readFestivalsFile();
  return offers.find((item) => item.id === id) ?? null;
}

export function createLocalFestival(input: LocalFestivalInput): LocalFestivalRecord {
  const store = readFestivalsFile();
  const nowIso = new Date().toISOString();
  const record: LocalFestivalRecord = {
    id: store.nextId,
    festival_name_en: input.festival_name_en,
    festival_name_hi: input.festival_name_hi,
    title_en: input.title_en,
    title_hi: input.title_hi,
    subtitle_en: input.subtitle_en,
    subtitle_hi: input.subtitle_hi,
    image_url: input.image_url,
    start_date: input.start_date,
    end_date: input.end_date,
    placements: input.placements,
    priority: input.priority,
    is_published: input.is_published,
    created_at: nowIso,
    updated_at: nowIso,
  };
  store.nextId += 1;
  store.offers.push(record);
  writeJsonAtomic(FESTIVALS_FILE, store);
  return record;
}

export function updateLocalFestival(
  id: number,
  input: LocalFestivalInput
): LocalFestivalRecord | null {
  const store = readFestivalsFile();
  const idx = store.offers.findIndex((item) => item.id === id);
  if (idx < 0) return null;

  const existing = store.offers[idx];
  const updated: LocalFestivalRecord = {
    ...existing,
    festival_name_en: input.festival_name_en,
    festival_name_hi: input.festival_name_hi,
    title_en: input.title_en,
    title_hi: input.title_hi,
    subtitle_en: input.subtitle_en,
    subtitle_hi: input.subtitle_hi,
    image_url: input.image_url,
    start_date: input.start_date,
    end_date: input.end_date,
    placements: input.placements,
    priority: input.priority,
    is_published: input.is_published,
    updated_at: new Date().toISOString(),
  };
  store.offers[idx] = updated;
  writeJsonAtomic(FESTIVALS_FILE, store);
  return updated;
}

export function patchLocalFestivalPublish(
  id: number,
  isPublished: boolean
): LocalFestivalRecord | null {
  const store = readFestivalsFile();
  const idx = store.offers.findIndex((item) => item.id === id);
  if (idx < 0) return null;

  const updated: LocalFestivalRecord = {
    ...store.offers[idx],
    is_published: isPublished,
    updated_at: new Date().toISOString(),
  };
  store.offers[idx] = updated;
  writeJsonAtomic(FESTIVALS_FILE, store);
  return updated;
}

export function deleteLocalFestival(id: number): boolean {
  const store = readFestivalsFile();
  const nextOffers = store.offers.filter((item) => item.id !== id);
  if (nextOffers.length === store.offers.length) return false;

  store.offers = nextOffers;
  writeJsonAtomic(FESTIVALS_FILE, store);
  return true;
}

/**
 * Local Upload Helpers (strictly confined inside `.local-data/uploads/`).
 */
export function resolveSafeUploadPath(rawFilename: string): string | null {
  if (!/^[a-z0-9][a-z0-9._-]*\.(webp|jpg|jpeg|png)$/i.test(rawFilename)) {
    return null;
  }
  if (rawFilename.includes('..')) return null;

  ensureDir(LOCAL_UPLOADS_DIR);
  const resolved = path.resolve(LOCAL_UPLOADS_DIR, rawFilename);
  if (!resolved.startsWith(LOCAL_UPLOADS_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

export function saveLocalUploadFile(
  filename: string,
  buffer: Buffer
): { filename: string; url: string; pathname: string } {
  assertDevelopmentOnly();
  const resolved = resolveSafeUploadPath(filename);
  if (!resolved) {
    throw new Error('Invalid upload filename.');
  }
  ensureDir(LOCAL_UPLOADS_DIR);
  fs.writeFileSync(resolved, buffer);
  return {
    filename,
    url: `/api/local-uploads/${filename}`,
    pathname: `local-uploads/${filename}`,
  };
}

/**
 * Local Admin Auth Store:
 * - If LOCAL_ADMIN_EMAIL & LOCAL_ADMIN_PASSWORD env vars are set, they take precedence.
 * - Otherwise uses `.local-data/admin.json` containing only a bcrypt password hash.
 * - If neither exists yet, first-run setup is enabled until claimed once.
 */
function readEnvAdmin(): { email: string; password: string } | null {
  const email = process.env.LOCAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.LOCAL_ADMIN_PASSWORD;
  if (email && password && password.length >= 8) {
    return { email, password };
  }
  return null;
}

export function readLocalAdminRecord(): LocalAdminRecord | null {
  assertDevelopmentOnly();
  if (!fs.existsSync(ADMIN_FILE)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')) as Partial<LocalAdminRecord>;
    if (
      typeof parsed.id === 'number' &&
      typeof parsed.email === 'string' &&
      typeof parsed.password_hash === 'string' &&
      parsed.password_hash.length > 0
    ) {
      return {
        id: parsed.id,
        email: parsed.email.trim().toLowerCase(),
        password_hash: parsed.password_hash,
        is_active: parsed.is_active === 0 ? 0 : 1,
        created_at: String(parsed.created_at ?? ''),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function isLocalAdminSetupRequired(): boolean {
  if (readEnvAdmin()) return false;
  return readLocalAdminRecord() === null;
}

export async function claimLocalAdminAccount(
  email: string,
  plainPassword: string
): Promise<LocalAdminRecord> {
  assertDevelopmentOnly();
  if (!isLocalAdminSetupRequired()) {
    throw new Error('ALREADY_CONFIGURED');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
  const record: LocalAdminRecord = {
    id: 1,
    email: normalizedEmail,
    password_hash: passwordHash,
    is_active: 1,
    created_at: new Date().toISOString(),
  };

  ensureDir(LOCAL_DATA_DIR);
  // Exclusive create flag prevents concurrent double-claim races.
  fs.writeFileSync(ADMIN_FILE, `${JSON.stringify(record, null, 2)}\n`, {
    encoding: 'utf8',
    flag: 'wx',
  });
  return record;
}

export async function verifyLocalAdminCredentials(
  email: string,
  plainPassword: string
): Promise<{ id: number; email: string } | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const envAdmin = readEnvAdmin();
  if (envAdmin) {
    if (normalizedEmail !== envAdmin.email) return null;
    const expectedHash = crypto.createHash('sha256').update(envAdmin.password).digest();
    const providedHash = crypto.createHash('sha256').update(plainPassword).digest();
    if (!crypto.timingSafeEqual(expectedHash, providedHash)) return null;
    return { id: 1, email: envAdmin.email };
  }

  const record = readLocalAdminRecord();
  if (!record || record.is_active !== 1) return null;
  if (normalizedEmail !== record.email) return null;

  const ok = await bcrypt.compare(plainPassword, record.password_hash);
  if (!ok) return null;
  return { id: record.id, email: record.email };
}

export function getActiveLocalAdminById(id: number): { id: number; email: string } | null {
  const envAdmin = readEnvAdmin();
  if (envAdmin) {
    return id === 1 ? { id: 1, email: envAdmin.email } : null;
  }
  const record = readLocalAdminRecord();
  if (!record || record.is_active !== 1 || record.id !== id) return null;
  return { id: record.id, email: record.email };
}
