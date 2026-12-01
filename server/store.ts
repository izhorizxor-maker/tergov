import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  AuditLogEntry,
  DatabaseState,
  Department,
  PublicUser,
  TechnicalErrorEntry,
  UserAccount,
} from './types.ts';
import { decryptBuffer, encryptBuffer, sha256Buffer } from './crypto.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const AUDIO_DIR = path.resolve(DATA_DIR, 'audio');
const DB_PATH = path.resolve(DATA_DIR, 'db.json');

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(AUDIO_DIR)) {
    fs.mkdirSync(AUDIO_DIR, { recursive: true });
  }
}

const DEFAULT_DEPARTMENTS: Department[] = [
  {
    id: 'dept-general',
    code: 'TB-01',
    name: {
      uz: 'Umumiy tergov boshqarmasi',
      ru: 'Главное следственное управление',
      en: 'General Investigation Directorate',
    },
  },
  {
    id: 'dept-economic',
    code: 'IB-02',
    name: {
      uz: 'Iqtisodiy jinoyatlarga qarshi kurashish bo‘limi',
      ru: 'Отдел по борьбе с экономическими преступлениями',
      en: 'Economic Crimes Division',
    },
  },
  {
    id: 'dept-cyber',
    code: 'KB-03',
    name: {
      uz: 'Kiberjinoyatlarni tergov qilish bo‘limi',
      ru: 'Отдел по расследованию киберпреступлений',
      en: 'Cybercrime Investigation Unit',
    },
  },
];

function createInitialDb(): DatabaseState {
  return {
    users: [],
    departments: DEFAULT_DEPARTMENTS,
    interrogations: [],
    auditLogs: [],
    technicalErrors: [],
    settings: {
      enforceTwoFactor: false,
      allowAdminCaseAccess: false,
      defaultSpeechMode: 'mixed',
      defaultTranslationLanguage: 'uz',
      audioEncryptionEnabled: true,
      retentionDays: 365,
    },
  };
}

let dbCache: DatabaseState | null = null;

export function loadDb(): DatabaseState {
  if (dbCache) return dbCache;
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    dbCache = initial;
    return dbCache;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseState;
    if (!parsed.departments || parsed.departments.length === 0) {
      parsed.departments = DEFAULT_DEPARTMENTS;
    }
    if (!parsed.settings) {
      parsed.settings = createInitialDb().settings;
    }
    dbCache = parsed;
    return dbCache;
  } catch {
    const fallback = createInitialDb();
    dbCache = fallback;
    return dbCache;
  }
}

export function saveDb(state: DatabaseState): void {
  ensureDirs();
  dbCache = state;
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function toPublicUser(user: UserAccount): PublicUser {
  const { passwordHash: _ph, twoFactorSecret: _tfs, ...rest } = user;
  return rest;
}

export function appendAuditLog(
  entry: Omit<AuditLogEntry, 'id' | 'timestamp'>
): void {
  const db = loadDb();
  const fullEntry: AuditLogEntry = {
    id: `aud-${crypto.randomUUID()}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  db.auditLogs.unshift(fullEntry);
  if (db.auditLogs.length > 2000) {
    db.auditLogs = db.auditLogs.slice(0, 2000);
  }
  saveDb(db);
}

export function appendTechnicalError(
  source: string,
  message: string,
  userId?: string
): void {
  const db = loadDb();
  const entry: TechnicalErrorEntry = {
    id: `err-${crypto.randomUUID()}`,
    timestamp: new Date().toISOString(),
    source,
    message,
    userId,
  };
  db.technicalErrors.unshift(entry);
  if (db.technicalErrors.length > 500) {
    db.technicalErrors = db.technicalErrors.slice(0, 500);
  }
  saveDb(db);
}

function resolveSafeAudioPath(fileName: string): string {
  const cleanName = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_');
  const resolved = path.resolve(AUDIO_DIR, cleanName);
  if (!resolved.startsWith(AUDIO_DIR + path.sep)) {
    throw new Error('Invalid audio file path.');
  }
  return resolved;
}

export function saveImmutableAudioFile(
  audioId: string,
  rawBuffer: Buffer,
  encrypt: boolean
): { fileName: string; sha256Hash: string; sizeBytes: number } {
  ensureDirs();
  const sha256Hash = sha256Buffer(rawBuffer);
  const fileName = `${audioId}.${encrypt ? 'enc' : 'bin'}`;
  const fullPath = resolveSafeAudioPath(fileName);
  if (fs.existsSync(fullPath)) {
    throw new Error('Immutable audio record already exists and cannot be overwritten.');
  }
  const toWrite = encrypt ? encryptBuffer(rawBuffer) : rawBuffer;
  fs.writeFileSync(fullPath, toWrite);
  return {
    fileName,
    sha256Hash,
    sizeBytes: rawBuffer.length,
  };
}

export function readImmutableAudioFile(fileName: string, encrypted: boolean): Buffer {
  const fullPath = resolveSafeAudioPath(fileName);
  if (!fs.existsSync(fullPath)) {
    throw new Error('Audio archive file not found on storage.');
  }
  const diskData = fs.readFileSync(fullPath);
  return encrypted ? decryptBuffer(diskData) : diskData;
}
