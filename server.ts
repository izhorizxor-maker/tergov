import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import {
  generateTotpCode,
  generateTotpSecret,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  verifyTotpCode,
} from './server/crypto.ts';
import { generateProtocolDocx } from './server/docxExport.ts';
import { generateProtocolPdf } from './server/pdfExport.ts';
import {
  analyzeInterrogationTranscript,
  formatSecondsToTimestamp,
  generateLiveInterrogationAdvice,
  transcribeAndTranslateAudio,
  translateTextSegment,
} from './server/gemini.ts';
import {
  appendAuditLog,
  appendTechnicalError,
  loadDb,
  readImmutableAudioFile,
  saveDb,
  saveImmutableAudioFile,
  toPublicUser,
} from './server/store.ts';
import {
  AudioInterruption,
  AudioRecord,
  InterrogationCase,
  SpeakerRole,
  SpeechLanguage,
  SubjectProfile,
  SubjectRole,
  UiLanguage,
  UserAccount,
  Utterance,
} from './server/types.ts';
import { getReqLang, SERVER_MESSAGES } from './server/i18n.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 40 * 1024 * 1024 }, // 40 MB max audio upload
});

function timingSafeCompareText(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function isPasswordAlreadyUsed(
  password: string,
  users: UserAccount[],
  excludeUserId?: string
): boolean {
  const envAdminPass = process.env.ADMIN_PASSCODE?.trim();
  if (envAdminPass && timingSafeCompareText(password, envAdminPass)) {
    return true;
  }
  for (const existing of users) {
    if (excludeUserId && existing.id === excludeUserId) continue;
    if (verifyPassword(password, existing.passwordHash)) {
      return true;
    }
  }
  return false;
}

function canAccessCase(user: UserAccount, item: InterrogationCase, allowAdminCaseAccess: boolean): boolean {
  if (item.investigatorId === user.id) return true;
  if (user.role === 'admin') return allowAdminCaseAccess;
  if (user.permissions.canAccessAllDepartmentCases && item.departmentId === user.departmentId) {
    return true;
  }
  return false;
}

function sanitizeSubjectProfile(raw: unknown): SubjectProfile | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const result: SubjectProfile = {};

  const assignStr = (key: keyof SubjectProfile, maxLen = 1000): void => {
    const val = obj[key];
    if (typeof val === 'string') {
      (result as Record<string, unknown>)[key] = val.trim().slice(0, maxLen);
    }
  };

  assignStr('birthDate', 40);
  assignStr('citizenship', 120);
  assignStr('maritalStatus', 120);
  assignStr('occupation', 240);
  assignStr('convictionHistory', 2000);
  assignStr('previousOffenses', 2000);
  assignStr('additionalNotes', 2000);

  if (obj.convictionCount !== undefined && obj.convictionCount !== null && obj.convictionCount !== '') {
    const parsed = Number(obj.convictionCount);
    if (Number.isFinite(parsed)) {
      result.convictionCount = Math.min(999, Math.max(0, Math.floor(parsed)));
    }
  }

  return result;
}

function authMiddleware(req: AuthedRequest, res: Response, next: NextFunction): void {
  const m = SERVER_MESSAGES[getReqLang(req)];
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: m.authRequired });
    return;
  }
  const token = header.slice(7).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: m.sessionInvalid });
    return;
  }
  const db = loadDb();
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user || user.blocked) {
    res.status(403).json({ error: m.accountDisabled });
    return;
  }
  req.user = user;
  next();
}

function adminMiddleware(req: AuthedRequest, res: Response, next: NextFunction): void {
  const m = SERVER_MESSAGES[getReqLang(req)];
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: m.adminRequired });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  // Ensure DB initialized on startup
  loadDb();

  // --- AUTHENTICATION ROUTES ---

  app.get('/api/auth/status', (_req, res) => {
    const db = loadDb();
    const hasAdmin = db.users.some((u) => u.role === 'admin');
    const envAdminPass = Boolean(process.env.ADMIN_PASSCODE?.trim());
    res.json({
      needsSetup: !hasAdmin && !envAdminPass,
      hasEnvAdminOverride: envAdminPass,
      enforceTwoFactor: db.settings.enforceTwoFactor,
      departments: db.departments,
    });
  });

  app.post('/api/auth/bootstrap', (req, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const envAdminPass = process.env.ADMIN_PASSCODE?.trim();
    const db = loadDb();
    const hasAdmin = db.users.some((u) => u.role === 'admin');
    if (hasAdmin || envAdminPass) {
      res.status(409).json({ error: m.adminAlreadyConfigured });
      return;
    }

    const { username, password, fullName, rankOrTitle, departmentId } = req.body as {
      username?: string;
      password?: string;
      fullName?: string;
      rankOrTitle?: string;
      departmentId?: string;
    };

    const cleanUser = (username ?? '').trim();
    if (!cleanUser || cleanUser.length < 3 || !password || password.length < 8 || !fullName?.trim()) {
      res.status(400).json({
        error: m.bootstrapRequired,
      });
      return;
    }

    if (isPasswordAlreadyUsed(password, db.users)) {
      res.status(409).json({ error: m.passwordAlreadyUsed });
      return;
    }

    const adminUser: UserAccount = {
      id: `usr-${crypto.randomUUID()}`,
      username: cleanUser,
      fullName: fullName.trim(),
      rankOrTitle: rankOrTitle?.trim() || m.defaultAdminRank,
      departmentId: departmentId || db.departments[0]?.id || 'dept-general',
      role: 'admin',
      passwordHash: hashPassword(password),
      twoFactorEnabled: false,
      blocked: false,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      permissions: {
        canCreateInterrogation: true,
        canExportDocuments: true,
        canAccessAllDepartmentCases: true,
      },
    };

    db.users.push(adminUser);
    saveDb(db);
    appendAuditLog({
      userId: adminUser.id,
      username: adminUser.username,
      userRole: adminUser.role,
      action: 'ADMIN_BOOTSTRAP',
      targetType: 'auth',
      detail: 'Initial administrator account claimed.',
    });

    const token = signSessionToken({
      sub: adminUser.id,
      username: adminUser.username,
      role: adminUser.role,
    });

    res.status(201).json({
      token,
      user: toPublicUser(adminUser),
      departments: db.departments,
      settings: db.settings,
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const { username, password, fullName, rankOrTitle, departmentId } = req.body as {
      username?: string;
      password?: string;
      fullName?: string;
      rankOrTitle?: string;
      departmentId?: string;
    };

    const cleanUser = (username ?? '').trim();
    if (!cleanUser || cleanUser.length < 3 || !password || password.length < 8 || !fullName?.trim()) {
      res.status(400).json({ error: m.registerRequired });
      return;
    }

    const db = loadDb();
    if (db.users.some((u) => u.username.toLowerCase() === cleanUser.toLowerCase())) {
      res.status(409).json({ error: m.usernameExists });
      return;
    }

    if (isPasswordAlreadyUsed(password, db.users)) {
      res.status(409).json({ error: m.passwordAlreadyUsed });
      return;
    }

    const validDept = db.departments.some((d) => d.id === departmentId)
      ? departmentId!
      : db.departments[0]?.id || 'dept-general';

    const newUser: UserAccount = {
      id: `usr-${crypto.randomUUID()}`,
      username: cleanUser,
      fullName: fullName.trim(),
      rankOrTitle: rankOrTitle?.trim() || m.defaultInvestigatorRank,
      departmentId: validDept,
      role: 'investigator',
      passwordHash: hashPassword(password),
      twoFactorEnabled: false,
      blocked: false,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      permissions: {
        canCreateInterrogation: true,
        canExportDocuments: true,
        canAccessAllDepartmentCases: false,
      },
    };

    db.users.push(newUser);
    saveDb(db);
    appendAuditLog({
      userId: newUser.id,
      username: newUser.username,
      userRole: newUser.role,
      action: 'USER_REGISTER',
      targetType: 'auth',
      detail: `Registered new investigator account "${newUser.username}"`,
    });

    const token = signSessionToken({
      sub: newUser.id,
      username: newUser.username,
      role: newUser.role,
    });

    res.status(201).json({
      token,
      user: toPublicUser(newUser),
      departments: db.departments,
      settings: db.settings,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const { username, password } = req.body as { username?: string; password?: string };
    const cleanUser = (username ?? '').trim().toLowerCase();
    if (!cleanUser || !password) {
      res.status(400).json({ error: m.loginRequired });
      return;
    }

    const db = loadDb();
    const envAdminPass = process.env.ADMIN_PASSCODE?.trim();
    let user = db.users.find((u) => u.username.toLowerCase() === cleanUser);

    // If ADMIN_PASSCODE is set in env and user logs in as 'admin' (or existing admin), honor override
    if (envAdminPass && (cleanUser === 'admin' || user?.role === 'admin')) {
      if (timingSafeCompareText(password, envAdminPass)) {
        if (!user) {
          user = {
            id: `usr-${crypto.randomUUID()}`,
            username: cleanUser,
            fullName: m.defaultAdminName,
            rankOrTitle: m.defaultAdminRank,
            departmentId: db.departments[0]?.id || 'dept-general',
            role: 'admin',
            passwordHash: hashPassword(envAdminPass),
            twoFactorEnabled: false,
            blocked: false,
            createdAt: new Date().toISOString(),
            permissions: {
              canCreateInterrogation: true,
              canExportDocuments: true,
              canAccessAllDepartmentCases: true,
            },
          };
          db.users.push(user);
          saveDb(db);
        }
      } else {
        res.status(401).json({ error: m.invalidCredentials });
        return;
      }
    } else {
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: m.invalidUsernamePassword });
        return;
      }
    }

    if (user.blocked) {
      res.status(403).json({ error: m.accountBlocked });
      return;
    }

    if (user.twoFactorEnabled && user.twoFactorSecret) {
      const challengeToken = signSessionToken(
        { sub: user.id, username: user.username, role: user.role },
        5 * 60 * 1000
      );
      res.json({
        requiresTwoFactor: true,
        challengeToken,
      });
      return;
    }

    user.lastLoginAt = new Date().toISOString();
    saveDb(db);
    appendAuditLog({
      userId: user.id,
      username: user.username,
      userRole: user.role,
      action: 'LOGIN_SUCCESS',
      targetType: 'auth',
      detail: 'User signed in with password.',
    });

    const token = signSessionToken({
      sub: user.id,
      username: user.username,
      role: user.role,
    });

    res.json({
      requiresTwoFactor: false,
      token,
      user: toPublicUser(user),
      departments: db.departments,
      settings: db.settings,
    });
  });

  app.post('/api/auth/verify-2fa', (req, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const { challengeToken, code } = req.body as { challengeToken?: string; code?: string };
    if (!challengeToken || !code) {
      res.status(400).json({ error: m.twoFactorFieldsRequired });
      return;
    }
    const payload = verifySessionToken(challengeToken);
    if (!payload) {
      res.status(401).json({ error: m.twoFactorExpired });
      return;
    }
    const db = loadDb();
    const user = db.users.find((u) => u.id === payload.sub);
    if (!user || user.blocked || !user.twoFactorSecret) {
      res.status(403).json({ error: m.twoFactorUnavailable });
      return;
    }
    if (!verifyTotpCode(user.twoFactorSecret, code)) {
      res.status(401).json({ error: m.invalid2faCode });
      return;
    }

    user.lastLoginAt = new Date().toISOString();
    saveDb(db);
    appendAuditLog({
      userId: user.id,
      username: user.username,
      userRole: user.role,
      action: 'LOGIN_2FA_VERIFIED',
      targetType: 'auth',
      detail: 'Two-factor authentication verified.',
    });

    const token = signSessionToken({
      sub: user.id,
      username: user.username,
      role: user.role,
    });

    res.json({
      token,
      user: toPublicUser(user),
      departments: db.departments,
      settings: db.settings,
    });
  });

  app.get('/api/auth/me', authMiddleware, (req: AuthedRequest, res) => {
    const db = loadDb();
    res.json({
      user: toPublicUser(req.user!),
      departments: db.departments,
      settings: db.settings,
    });
  });

  app.post('/api/auth/2fa/setup', authMiddleware, (req: AuthedRequest, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id)!;
    const secret = generateTotpSecret();
    user.twoFactorSecret = secret;
    saveDb(db);
    const otpauthUrl = `otpauth://totp/AITergovchi:${encodeURIComponent(user.username)}?secret=${secret}&issuer=AITergovchi`;
    res.json({
      secret,
      otpauthUrl,
      currentCodePreview: generateTotpCode(secret),
    });
  });

  app.post('/api/auth/2fa/confirm', authMiddleware, (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const { code, enable } = req.body as { code?: string; enable?: boolean };
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id)!;

    if (enable === false) {
      if (db.settings.enforceTwoFactor) {
        res.status(400).json({ error: m.twoFactorEnforced });
        return;
      }
      user.twoFactorEnabled = false;
      saveDb(db);
      appendAuditLog({
        userId: user.id,
        username: user.username,
        userRole: user.role,
        action: '2FA_DISABLED',
        targetType: 'auth',
        detail: 'User disabled 2FA.',
      });
      res.json({ user: toPublicUser(user) });
      return;
    }

    if (!user.twoFactorSecret || !code || !verifyTotpCode(user.twoFactorSecret, code)) {
      res.status(400).json({ error: m.invalid2faCode });
      return;
    }
    user.twoFactorEnabled = true;
    saveDb(db);
    appendAuditLog({
      userId: user.id,
      username: user.username,
      userRole: user.role,
      action: '2FA_ENABLED',
      targetType: 'auth',
      detail: 'User enabled TOTP two-factor authentication.',
    });
    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/auth/change-password', authMiddleware, (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      res.status(400).json({ error: m.passwordChangeFieldsRequired });
      return;
    }
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id)!;
    if (!verifyPassword(currentPassword, user.passwordHash)) {
      res.status(401).json({ error: m.currentPasswordIncorrect });
      return;
    }
    if (isPasswordAlreadyUsed(newPassword, db.users, user.id)) {
      res.status(409).json({ error: m.passwordAlreadyUsed });
      return;
    }
    user.passwordHash = hashPassword(newPassword);
    saveDb(db);
    appendAuditLog({
      userId: user.id,
      username: user.username,
      userRole: user.role,
      action: 'PASSWORD_CHANGED',
      targetType: 'auth',
      detail: 'User changed account password.',
    });
    res.json({ ok: true });
  });

  // --- INTERROGATION CASE ROUTES ---

  app.get('/api/interrogations', authMiddleware, (req: AuthedRequest, res) => {
    const db = loadDb();
    const user = req.user!;
    const visible = db.interrogations.filter((item) =>
      canAccessCase(user, item, db.settings.allowAdminCaseAccess)
    );
    res.json({ interrogations: visible });
  });

  app.get('/api/interrogations/:id', authMiddleware, (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const db = loadDb();
    const item = db.interrogations.find((c) => c.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: m.caseNotFound });
      return;
    }
    if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
      res.status(403).json({ error: m.caseAccessDenied });
      return;
    }
    res.json({ interrogation: item });
  });

  app.post('/api/interrogations', authMiddleware, (req: AuthedRequest, res) => {
    const lang = getReqLang(req);
    const m = SERVER_MESSAGES[lang];
    const user = req.user!;
    if (!user.permissions.canCreateInterrogation && user.role !== 'admin') {
      res.status(403).json({ error: m.createPermissionDenied });
      return;
    }

    const body = req.body as {
      caseNumber?: string;
      investigativeBody?: string;
      location?: string;
      subjectFullName?: string;
      subjectRole?: SubjectRole;
      subjectPhone?: string;
      subjectIdentifier?: string;
      subjectAddress?: string;
      subjectProfile?: unknown;
      speechLanguageMode?: SpeechLanguage;
      targetTranslationLanguage?: UiLanguage;
    };

    if (!body.caseNumber?.trim() || !body.subjectFullName?.trim()) {
      res.status(400).json({ error: m.caseCreateFieldsRequired });
      return;
    }

    const db = loadDb();
    const now = new Date();
    const id = `int-${crypto.randomUUID()}`;
    const dept = db.departments.find((d) => d.id === user.departmentId);
    const investigativeBody =
      body.investigativeBody?.trim() || dept?.name[lang] || m.defaultInvestigativeBody;
    const subjectRole: SubjectRole =
      body.subjectRole === 'applicant' ||
      body.subjectRole === 'victim' ||
      body.subjectRole === 'suspect' ||
      body.subjectRole === 'witness' ||
      body.subjectRole === 'attestant'
        ? body.subjectRole
        : 'witness';

    const speechMode: SpeechLanguage =
      body.speechLanguageMode === 'uz' ||
      body.speechLanguageMode === 'ru' ||
      body.speechLanguageMode === 'en' ||
      body.speechLanguageMode === 'mixed'
        ? body.speechLanguageMode
        : db.settings.defaultSpeechMode;

    const targetLang: UiLanguage =
      body.targetTranslationLanguage === 'uz' ||
      body.targetTranslationLanguage === 'ru' ||
      body.targetTranslationLanguage === 'en'
        ? body.targetTranslationLanguage
        : db.settings.defaultTranslationLanguage;

    const localizedRole = m.roles[subjectRole];
    const defaultLoc = body.location?.trim() || m.defaultLocation;
    const subjectPhone = body.subjectPhone?.trim() || '';

    const newCase: InterrogationCase = {
      id,
      caseNumber: body.caseNumber.trim(),
      investigativeBody,
      departmentId: user.departmentId,
      location: defaultLoc,
      investigatorId: user.id,
      investigatorName: user.fullName,
      investigatorRank: user.rankOrTitle,
      subjectFullName: body.subjectFullName.trim(),
      subjectRole,
      subjectPhone,
      subjectIdentifier: body.subjectIdentifier?.trim() || '',
      subjectAddress: body.subjectAddress?.trim() || '',
      subjectProfile: sanitizeSubjectProfile(body.subjectProfile),
      speechLanguageMode: speechMode,
      targetTranslationLanguage: targetLang,
      status: 'draft',
      startedAt: now.toISOString(),
      durationSec: 0,
      utterances: [],
      audioRecords: [],
      analysis: null,
      protocol: {
        investigativeBody,
        caseNumber: body.caseNumber.trim(),
        interrogationDate: now.toISOString().slice(0, 10),
        startTime: now.toTimeString().slice(0, 5),
        endTime: '',
        location: defaultLoc,
        investigatorInfo: `${user.fullName} (${user.rankOrTitle})`,
        subjectInfo: `${body.subjectFullName.trim()} — ${localizedRole}${subjectPhone ? `, ${m.phoneShort}: ${subjectPhone}` : ''}${body.subjectIdentifier ? `, ID: ${body.subjectIdentifier.trim()}` : ''}${body.subjectAddress ? `, ${body.subjectAddress.trim()}` : ''}`,
        proceduralNotes: '',
        draftStatus: 'draft',
        revisions: [],
      },
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    db.interrogations.unshift(newCase);
    saveDb(db);
    appendAuditLog({
      userId: user.id,
      username: user.username,
      userRole: user.role,
      action: 'CREATE_INTERROGATION',
      targetType: 'interrogation',
      targetId: newCase.id,
      detail: `Created interrogation case ${newCase.caseNumber}`,
    });

    res.status(201).json({ interrogation: newCase });
  });

  app.patch('/api/interrogations/:id', authMiddleware, (req: AuthedRequest, res) => {
    const lang = getReqLang(req);
    const m = SERVER_MESSAGES[lang];
    const db = loadDb();
    const item = db.interrogations.find((c) => c.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: m.caseNotFound });
      return;
    }
    if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
      res.status(403).json({ error: m.accessDenied });
      return;
    }

    const patch = req.body as Partial<InterrogationCase>;
    if (patch.status) item.status = patch.status;
    if (typeof patch.durationSec === 'number') item.durationSec = Math.max(0, patch.durationSec);
    if (patch.endedAt) {
      item.endedAt = patch.endedAt;
      item.protocol.endTime = new Date(patch.endedAt).toTimeString().slice(0, 5);
    }
    if (patch.targetTranslationLanguage) {
      item.targetTranslationLanguage = patch.targetTranslationLanguage;
    }
    if (patch.speechLanguageMode) {
      item.speechLanguageMode = patch.speechLanguageMode;
    }

    let subjectChanged = false;
    if (typeof patch.subjectFullName === 'string' && patch.subjectFullName.trim()) {
      item.subjectFullName = patch.subjectFullName.trim().slice(0, 200);
      subjectChanged = true;
    }
    if (
      patch.subjectRole === 'applicant' ||
      patch.subjectRole === 'victim' ||
      patch.subjectRole === 'suspect' ||
      patch.subjectRole === 'witness' ||
      patch.subjectRole === 'attestant'
    ) {
      item.subjectRole = patch.subjectRole;
      subjectChanged = true;
    }
    if (typeof patch.subjectPhone === 'string') {
      item.subjectPhone = patch.subjectPhone.trim().slice(0, 60);
      subjectChanged = true;
    }
    if (typeof patch.subjectIdentifier === 'string') {
      item.subjectIdentifier = patch.subjectIdentifier.trim().slice(0, 120);
      subjectChanged = true;
    }
    if (typeof patch.subjectAddress === 'string') {
      item.subjectAddress = patch.subjectAddress.trim().slice(0, 300);
      subjectChanged = true;
    }
    if (patch.subjectProfile !== undefined) {
      const sanitizedProfile = sanitizeSubjectProfile(patch.subjectProfile);
      if (sanitizedProfile) {
        item.subjectProfile = {
          ...(item.subjectProfile ?? {}),
          ...sanitizedProfile,
        };
      }
    }
    if (subjectChanged) {
      const localizedRole = m.roles[item.subjectRole];
      item.protocol.subjectInfo = `${item.subjectFullName} — ${localizedRole}${item.subjectPhone ? `, ${m.phoneShort}: ${item.subjectPhone}` : ''}${item.subjectIdentifier ? `, ID: ${item.subjectIdentifier}` : ''}${item.subjectAddress ? `, ${item.subjectAddress}` : ''}`;
    }

    item.updatedAt = new Date().toISOString();
    saveDb(db);

    appendAuditLog({
      userId: req.user!.id,
      username: req.user!.username,
      userRole: req.user!.role,
      action: 'UPDATE_INTERROGATION_STATE',
      targetType: 'interrogation',
      targetId: item.id,
      detail: `Updated status to ${item.status}, duration ${item.durationSec}s`,
    });

    res.json({ interrogation: item });
  });

  // Upload immutable original audio (recording completion or file upload)
  app.post(
    '/api/interrogations/:id/audio',
    authMiddleware,
    upload.single('audio'),
    async (req: AuthedRequest, res) => {
      const m = SERVER_MESSAGES[getReqLang(req)];
      try {
        const db = loadDb();
        const item = db.interrogations.find((c) => c.id === req.params.id);
        if (!item) {
          res.status(404).json({ error: m.caseNotFound });
          return;
        }
        if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
          res.status(403).json({ error: m.accessDenied });
          return;
        }
        if (!req.file) {
          res.status(400).json({ error: m.audioFileRequired });
          return;
        }

        const audioId = `audrec-${crypto.randomUUID()}`;
        const encrypted = db.settings.audioEncryptionEnabled;
        const saved = saveImmutableAudioFile(audioId, req.file.buffer, encrypted);
        const durationSec = Number(req.body.durationSec) || 0;
        let interruptions: AudioInterruption[] = [];
        try {
          if (req.body.interruptions) {
            interruptions = JSON.parse(String(req.body.interruptions)) as AudioInterruption[];
          }
        } catch {
          interruptions = [];
        }

        const record: AudioRecord = {
          id: audioId,
          interrogationId: item.id,
          fileName: saved.fileName,
          mimeType: req.file.mimetype || 'audio/webm',
          durationSec,
          sizeBytes: saved.sizeBytes,
          sha256Hash: saved.sha256Hash,
          encrypted,
          createdAt: new Date().toISOString(),
          immutable: true,
          interruptions,
        };

        item.audioRecords.push(record);
        if (durationSec > item.durationSec) {
          item.durationSec = durationSec;
        }
        item.updatedAt = new Date().toISOString();
        saveDb(db);

        appendAuditLog({
          userId: req.user!.id,
          username: req.user!.username,
          userRole: req.user!.role,
          action: 'SAVE_IMMUTABLE_AUDIO',
          targetType: 'audio',
          targetId: record.id,
          detail: `Saved immutable audio (${record.sizeBytes} bytes, SHA-256 ${record.sha256Hash.slice(0, 12)})`,
        });

        res.status(201).json({ audioRecord: record, interrogation: item });
      } catch (err) {
        const message = err instanceof Error ? err.message : m.audioStoreFailed;
        appendTechnicalError('POST /api/interrogations/:id/audio', message, req.user?.id);
        res.status(500).json({ error: message });
      }
    }
  );

  // Stream decrypted immutable original audio
  app.get('/api/audio/:audioId/stream', authMiddleware, (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    try {
      const db = loadDb();
      let foundCase: InterrogationCase | undefined;
      let foundRecord: AudioRecord | undefined;
      for (const c of db.interrogations) {
        const rec = c.audioRecords.find((a) => a.id === req.params.audioId);
        if (rec) {
          foundCase = c;
          foundRecord = rec;
          break;
        }
      }
      if (!foundCase || !foundRecord) {
        res.status(404).json({ error: m.audioRecordNotFound });
        return;
      }
      if (!canAccessCase(req.user!, foundCase, db.settings.allowAdminCaseAccess)) {
        res.status(403).json({ error: m.accessDenied });
        return;
      }

      const buf = readImmutableAudioFile(foundRecord.fileName, foundRecord.encrypted);
      res.setHeader('Content-Type', foundRecord.mimeType || 'audio/webm');
      res.setHeader('Content-Length', String(buf.length));
      res.setHeader('Accept-Ranges', 'bytes');
      res.send(buf);
    } catch (err) {
      const message = err instanceof Error ? err.message : m.audioReadFailed;
      appendTechnicalError('GET /api/audio/:audioId/stream', message, req.user?.id);
      res.status(500).json({ error: message });
    }
  });

  // Transcribe & translate an audio chunk or uploaded audio file via Gemini
  app.post(
    '/api/interrogations/:id/transcribe',
    authMiddleware,
    upload.single('audio'),
    async (req: AuthedRequest, res) => {
      const m = SERVER_MESSAGES[getReqLang(req)];
      try {
        const db = loadDb();
        const item = db.interrogations.find((c) => c.id === req.params.id);
        if (!item) {
          res.status(404).json({ error: m.caseNotFound });
          return;
        }
        if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
          res.status(403).json({ error: m.accessDenied });
          return;
        }
        if (!req.file) {
          res.status(400).json({ error: m.audioChunkRequired });
          return;
        }

        const defaultSpeaker: SpeakerRole =
          req.body.defaultSpeaker === 'investigator' ? 'investigator' : 'subject';
        const baseOffsetSec = Number(req.body.baseOffsetSec) || 0;
        const targetLang: UiLanguage =
          req.body.targetLanguage === 'uz' ||
          req.body.targetLanguage === 'ru' ||
          req.body.targetLanguage === 'en'
            ? req.body.targetLanguage
            : item.targetTranslationLanguage;

        const audioBase64 = req.file.buffer.toString('base64');
        const result = await transcribeAndTranslateAudio({
          audioBase64,
          mimeType: req.file.mimetype || 'audio/webm',
          speechLanguageMode: item.speechLanguageMode,
          targetLanguage: targetLang,
          defaultSpeaker,
          baseOffsetSec,
        });

        const addedUtterances: Utterance[] = result.segments.map((seg) => ({
          id: `utt-${crypto.randomUUID()}`,
          speaker: seg.speaker,
          speakerLabel: seg.speaker === 'investigator' ? item.investigatorName : item.subjectFullName,
          startTimeSec: seg.offsetSec,
          timestampLabel: formatSecondsToTimestamp(seg.offsetSec),
          detectedLanguage: seg.detectedLanguage,
          originalText: seg.originalText,
          translatedText: seg.translatedText,
          targetLanguage: targetLang,
          hasUnclearWords: seg.hasUnclearWords,
          unclearSegments: seg.unclearSegments,
          edited: false,
          revisions: [],
        }));

        item.utterances.push(...addedUtterances);
        item.updatedAt = new Date().toISOString();
        saveDb(db);

        appendAuditLog({
          userId: req.user!.id,
          username: req.user!.username,
          userRole: req.user!.role,
          action: 'AI_TRANSCRIBE_AUDIO',
          targetType: 'transcript',
          targetId: item.id,
          detail: `Transcribed ${addedUtterances.length} utterances (target: ${targetLang})`,
        });

        res.json({
          addedUtterances,
          interrogation: item,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : m.transcriptionFailed;
        appendTechnicalError('POST /api/interrogations/:id/transcribe', message, req.user?.id);
        res.status(502).json({ error: message });
      }
    }
  );

  // Add manual utterance with automatic Gemini language detection & translation
  app.post('/api/interrogations/:id/utterances', authMiddleware, async (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    try {
      const db = loadDb();
      const item = db.interrogations.find((c) => c.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: m.caseNotFound });
        return;
      }
      if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
        res.status(403).json({ error: m.accessDenied });
        return;
      }

      const { speaker, text, startTimeSec, targetLanguage } = req.body as {
        speaker?: SpeakerRole;
        text?: string;
        startTimeSec?: number;
        targetLanguage?: UiLanguage;
      };
      if (!text?.trim()) {
        res.status(400).json({ error: m.textRequired });
        return;
      }
      const targetLang: UiLanguage =
        targetLanguage === 'uz' || targetLanguage === 'ru' || targetLanguage === 'en'
          ? targetLanguage
          : item.targetTranslationLanguage;

      const translated = await translateTextSegment({
        text: text.trim(),
        targetLanguage: targetLang,
      });

      const sec = Math.max(0, Number(startTimeSec) || item.durationSec);
      const utterance: Utterance = {
        id: `utt-${crypto.randomUUID()}`,
        speaker: speaker === 'investigator' ? 'investigator' : 'subject',
        speakerLabel: speaker === 'investigator' ? item.investigatorName : item.subjectFullName,
        startTimeSec: sec,
        timestampLabel: formatSecondsToTimestamp(sec),
        detectedLanguage: translated.detectedLanguage,
        originalText: text.trim(),
        translatedText: translated.translatedText,
        targetLanguage: targetLang,
        hasUnclearWords:
          text.toLowerCase().includes('[tushunarsiz]') || text.toLowerCase().includes('[unclear]'),
        edited: false,
        revisions: [],
      };

      item.utterances.push(utterance);
      item.updatedAt = new Date().toISOString();
      saveDb(db);

      res.status(201).json({ utterance, interrogation: item });
    } catch (err) {
      const message = err instanceof Error ? err.message : m.translateFailed;
      appendTechnicalError('POST /api/interrogations/:id/utterances', message, req.user?.id);
      res.status(502).json({ error: message });
    }
  });

  // Edit transcript utterance manually (with mandatory audit revision history)
  app.patch('/api/interrogations/:id/utterances/:uttId', authMiddleware, (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const db = loadDb();
    const item = db.interrogations.find((c) => c.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: m.caseNotFound });
      return;
    }
    if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
      res.status(403).json({ error: m.accessDenied });
      return;
    }

    const utt = item.utterances.find((u) => u.id === req.params.uttId);
    if (!utt) {
      res.status(404).json({ error: m.utteranceNotFound });
      return;
    }

    const { originalText, translatedText, speaker, reason } = req.body as {
      originalText?: string;
      translatedText?: string;
      speaker?: SpeakerRole;
      reason?: string;
    };

    utt.revisions.unshift({
      id: `rev-${crypto.randomUUID()}`,
      editedBy: req.user!.id,
      editedByName: req.user!.fullName,
      editedAt: new Date().toISOString(),
      previousOriginalText: utt.originalText,
      previousTranslatedText: utt.translatedText,
      reason: reason?.trim() || m.manualCorrectionReason,
    });

    if (typeof originalText === 'string' && originalText.trim()) {
      utt.originalText = originalText.trim();
      utt.hasUnclearWords =
        utt.originalText.toLowerCase().includes('[tushunarsiz]') ||
        utt.originalText.toLowerCase().includes('[unclear]');
    }
    if (typeof translatedText === 'string' && translatedText.trim()) {
      utt.translatedText = translatedText.trim();
    }
    if (speaker === 'investigator' || speaker === 'subject') {
      utt.speaker = speaker;
      utt.speakerLabel = speaker === 'investigator' ? item.investigatorName : item.subjectFullName;
    }
    utt.edited = true;
    item.updatedAt = new Date().toISOString();
    saveDb(db);

    appendAuditLog({
      userId: req.user!.id,
      username: req.user!.username,
      userRole: req.user!.role,
      action: 'EDIT_TRANSCRIPT_UTTERANCE',
      targetType: 'transcript',
      targetId: utt.id,
      detail: `Edited transcript segment ${utt.timestampLabel} in case ${item.caseNumber}`,
    });

    res.json({ utterance: utt, interrogation: item });
  });

  // Run AI Analysis (repetitions, contradictions, recommended follow-ups, timeline, entities)
  app.post('/api/interrogations/:id/analyze', authMiddleware, async (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    try {
      const db = loadDb();
      const item = db.interrogations.find((c) => c.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: m.caseNotFound });
        return;
      }
      if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
        res.status(403).json({ error: m.accessDenied });
        return;
      }
      if (item.utterances.length === 0) {
        res.status(400).json({ error: m.transcriptEmpty });
        return;
      }

      const { analysisLanguage } = req.body as { analysisLanguage?: UiLanguage };
      const lang: UiLanguage =
        analysisLanguage === 'uz' || analysisLanguage === 'ru' || analysisLanguage === 'en'
          ? analysisLanguage
          : item.targetTranslationLanguage;

      const analysis = await analyzeInterrogationTranscript({
        utterances: item.utterances,
        analysisLanguage: lang,
      });

      item.analysis = analysis;
      item.updatedAt = new Date().toISOString();
      saveDb(db);

      appendAuditLog({
        userId: req.user!.id,
        username: req.user!.username,
        userRole: req.user!.role,
        action: 'AI_ANALYZE_INTERROGATION',
        targetType: 'interrogation',
        targetId: item.id,
        detail: `AI analysis completed (${analysis.contradictions.length} contradictions, ${analysis.repetitions.length} repetitions)`,
      });

      res.json({ analysis, interrogation: item });
    } catch (err) {
      const message = err instanceof Error ? err.message : m.analysisFailed;
      appendTechnicalError('POST /api/interrogations/:id/analyze', message, req.user?.id);
      res.status(502).json({ error: message });
    }
  });

  // Live AI follow-up advice during ongoing interrogation recording
  app.post('/api/interrogations/:id/live-advice', authMiddleware, async (req: AuthedRequest, res) => {
    const lang = getReqLang(req);
    const m = SERVER_MESSAGES[lang];
    try {
      const db = loadDb();
      const item = db.interrogations.find((c) => c.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: m.caseNotFound });
        return;
      }
      if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
        res.status(403).json({ error: m.accessDenied });
        return;
      }
      if (item.utterances.length === 0) {
        res.json({ liveAdvice: null, interrogation: item });
        return;
      }

      const { analysisLanguage } = req.body as { analysisLanguage?: UiLanguage };
      const targetLang: UiLanguage =
        analysisLanguage === 'uz' || analysisLanguage === 'ru' || analysisLanguage === 'en'
          ? analysisLanguage
          : lang;

      const liveAdvice = await generateLiveInterrogationAdvice({
        utterances: item.utterances,
        subjectName: item.subjectFullName,
        subjectRole: m.roles[item.subjectRole] ?? item.subjectRole,
        analysisLanguage: targetLang,
      });

      item.liveAdvice = liveAdvice;
      item.updatedAt = new Date().toISOString();
      saveDb(db);

      res.json({ liveAdvice, interrogation: item });
    } catch (err) {
      const message = err instanceof Error ? err.message : m.analysisFailed;
      appendTechnicalError('POST /api/interrogations/:id/live-advice', message, req.user?.id);
      res.status(502).json({ error: message });
    }
  });

  // Update Protocol Document & record revision history
  app.patch('/api/interrogations/:id/protocol', authMiddleware, (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const db = loadDb();
    const item = db.interrogations.find((c) => c.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: m.caseNotFound });
      return;
    }
    if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
      res.status(403).json({ error: m.accessDenied });
      return;
    }

    const { protocolPatch, note, approve } = req.body as {
      protocolPatch?: Partial<InterrogationCase['protocol']>;
      note?: string;
      approve?: boolean;
    };

    const nextVersion = item.protocol.revisions.length + 1;
    item.protocol.revisions.unshift({
      id: `prev-${crypto.randomUUID()}`,
      version: nextVersion,
      editedBy: req.user!.id,
      editedByName: req.user!.fullName,
      editedAt: new Date().toISOString(),
      note: approve
        ? m.protocolApprovedNote
        : note?.trim() || m.protocolUpdatedNote,
      snapshotSummary: `${item.protocol.caseNumber} · ${item.protocol.location}`,
    });

    if (protocolPatch) {
      if (typeof protocolPatch.investigativeBody === 'string') {
        item.protocol.investigativeBody = protocolPatch.investigativeBody;
      }
      if (typeof protocolPatch.caseNumber === 'string') {
        item.protocol.caseNumber = protocolPatch.caseNumber;
      }
      if (typeof protocolPatch.interrogationDate === 'string') {
        item.protocol.interrogationDate = protocolPatch.interrogationDate;
      }
      if (typeof protocolPatch.startTime === 'string') {
        item.protocol.startTime = protocolPatch.startTime;
      }
      if (typeof protocolPatch.endTime === 'string') {
        item.protocol.endTime = protocolPatch.endTime;
      }
      if (typeof protocolPatch.location === 'string') {
        item.protocol.location = protocolPatch.location;
      }
      if (typeof protocolPatch.investigatorInfo === 'string') {
        item.protocol.investigatorInfo = protocolPatch.investigatorInfo;
      }
      if (typeof protocolPatch.subjectInfo === 'string') {
        item.protocol.subjectInfo = protocolPatch.subjectInfo;
      }
      if (typeof protocolPatch.proceduralNotes === 'string') {
        item.protocol.proceduralNotes = protocolPatch.proceduralNotes;
      }
    }

    if (approve === true) {
      item.protocol.draftStatus = 'approved';
      item.protocol.approvedAt = new Date().toISOString();
      item.protocol.approvedBy = req.user!.fullName;
      item.status = 'approved';
    } else if (approve === false) {
      item.protocol.draftStatus = 'draft';
      if (item.status === 'approved') item.status = 'completed';
    }

    item.updatedAt = new Date().toISOString();
    saveDb(db);

    appendAuditLog({
      userId: req.user!.id,
      username: req.user!.username,
      userRole: req.user!.role,
      action: approve ? 'APPROVE_PROTOCOL' : 'UPDATE_PROTOCOL',
      targetType: 'document',
      targetId: item.id,
      detail: `Protocol v${nextVersion} updated (${item.protocol.draftStatus})`,
    });

    res.json({ interrogation: item });
  });

  // Download genuine Word (.docx) Protocol Draft
  app.get('/api/interrogations/:id/export/docx', authMiddleware, async (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    try {
      const db = loadDb();
      const item = db.interrogations.find((c) => c.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: m.caseNotFound });
        return;
      }
      if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
        res.status(403).json({ error: m.accessDenied });
        return;
      }
      if (!req.user!.permissions.canExportDocuments && req.user!.role !== 'admin') {
        res.status(403).json({ error: m.exportPermissionDenied });
        return;
      }

      const qLang = String(req.query.lang || 'uz');
      const lang: UiLanguage = qLang === 'ru' || qLang === 'en' ? qLang : 'uz';
      const buffer = await generateProtocolDocx(item, lang);
      const safeName = item.caseNumber.replace(/[^a-zA-Z0-9_-]/g, '_') || item.id;

      appendAuditLog({
        userId: req.user!.id,
        username: req.user!.username,
        userRole: req.user!.role,
        action: 'EXPORT_DOCX',
        targetType: 'document',
        targetId: item.id,
        detail: `Exported Word DOCX protocol (${lang})`,
      });

      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      res.setHeader('Content-Disposition', `attachment; filename="Protocol_${safeName}.docx"`);
      res.send(buffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : m.docxFailed;
      appendTechnicalError('GET /api/interrogations/:id/export/docx', message, req.user?.id);
      res.status(500).json({ error: message });
    }
  });

  // Download genuine PDF Protocol Document
  app.get('/api/interrogations/:id/export/pdf', authMiddleware, async (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    try {
      const db = loadDb();
      const item = db.interrogations.find((c) => c.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: m.caseNotFound });
        return;
      }
      if (!canAccessCase(req.user!, item, db.settings.allowAdminCaseAccess)) {
        res.status(403).json({ error: m.accessDenied });
        return;
      }
      if (!req.user!.permissions.canExportDocuments && req.user!.role !== 'admin') {
        res.status(403).json({ error: m.exportPermissionDenied });
        return;
      }

      const qLang = String(req.query.lang || 'uz');
      const lang: UiLanguage = qLang === 'ru' || qLang === 'en' ? qLang : 'uz';
      const buffer = await generateProtocolPdf(item, lang);
      const safeName = item.caseNumber.replace(/[^a-zA-Z0-9_-]/g, '_') || item.id;

      appendAuditLog({
        userId: req.user!.id,
        username: req.user!.username,
        userRole: req.user!.role,
        action: 'EXPORT_PDF',
        targetType: 'document',
        targetId: item.id,
        detail: `Exported PDF protocol (${lang})`,
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Protocol_${safeName}.pdf"`);
      res.send(buffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : m.pdfFailed;
      appendTechnicalError('GET /api/interrogations/:id/export/pdf', message, req.user?.id);
      res.status(500).json({ error: message });
    }
  });

  // --- ADMINISTRATOR ROUTES ---

  app.get('/api/admin/overview', authMiddleware, adminMiddleware, (_req: AuthedRequest, res) => {
    const db = loadDb();
    res.json({
      users: db.users.map(toPublicUser),
      departments: db.departments,
      auditLogs: db.auditLogs.slice(0, 200),
      technicalErrors: db.technicalErrors.slice(0, 100),
      settings: db.settings,
      stats: {
        totalUsers: db.users.length,
        activeUsers: db.users.filter((u) => !u.blocked).length,
        totalInterrogations: db.interrogations.length,
        totalAudioFiles: db.interrogations.reduce((sum, c) => sum + c.audioRecords.length, 0),
      },
    });
  });

  app.post('/api/admin/users', authMiddleware, adminMiddleware, (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const {
      username,
      password,
      fullName,
      rankOrTitle,
      departmentId,
      role,
      permissions,
    } = req.body as {
      username?: string;
      password?: string;
      fullName?: string;
      rankOrTitle?: string;
      departmentId?: string;
      role?: 'admin' | 'investigator';
      permissions?: Partial<UserAccount['permissions']>;
    };

    const cleanUser = (username ?? '').trim();
    if (!cleanUser || cleanUser.length < 3 || !password || password.length < 8 || !fullName?.trim()) {
      res.status(400).json({
        error: m.bootstrapRequired,
      });
      return;
    }

    const db = loadDb();
    if (db.users.some((u) => u.username.toLowerCase() === cleanUser.toLowerCase())) {
      res.status(409).json({ error: m.usernameExists });
      return;
    }
    if (isPasswordAlreadyUsed(password, db.users)) {
      res.status(409).json({ error: m.passwordAlreadyUsed });
      return;
    }

    const newUser: UserAccount = {
      id: `usr-${crypto.randomUUID()}`,
      username: cleanUser,
      fullName: fullName.trim(),
      rankOrTitle: rankOrTitle?.trim() || m.defaultInvestigatorRank,
      departmentId: departmentId || db.departments[0]?.id || 'dept-general',
      role: role === 'admin' ? 'admin' : 'investigator',
      passwordHash: hashPassword(password),
      twoFactorEnabled: false,
      blocked: false,
      createdAt: new Date().toISOString(),
      permissions: {
        canCreateInterrogation: permissions?.canCreateInterrogation ?? true,
        canExportDocuments: permissions?.canExportDocuments ?? true,
        canAccessAllDepartmentCases: permissions?.canAccessAllDepartmentCases ?? false,
      },
    };

    db.users.push(newUser);
    saveDb(db);
    appendAuditLog({
      userId: req.user!.id,
      username: req.user!.username,
      userRole: req.user!.role,
      action: 'ADMIN_CREATE_USER',
      targetType: 'admin',
      targetId: newUser.id,
      detail: `Created ${newUser.role} user "${newUser.username}"`,
    });

    res.status(201).json({ user: toPublicUser(newUser) });
  });

  app.patch('/api/admin/users/:id', authMiddleware, adminMiddleware, (req: AuthedRequest, res) => {
    const m = SERVER_MESSAGES[getReqLang(req)];
    const db = loadDb();
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: m.userNotFound });
      return;
    }

    const { blocked, departmentId, role, permissions, rankOrTitle, fullName } = req.body as {
      blocked?: boolean;
      departmentId?: string;
      role?: 'admin' | 'investigator';
      permissions?: Partial<UserAccount['permissions']>;
      rankOrTitle?: string;
      fullName?: string;
    };

    if (typeof blocked === 'boolean') {
      if (target.id === req.user!.id && blocked) {
        res.status(400).json({ error: m.cannotBlockSelf });
        return;
      }
      target.blocked = blocked;
    }
    if (departmentId) target.departmentId = departmentId;
    if (role === 'admin' || role === 'investigator') target.role = role;
    if (rankOrTitle) target.rankOrTitle = rankOrTitle.trim();
    if (fullName) target.fullName = fullName.trim();
    if (permissions) {
      target.permissions = {
        ...target.permissions,
        ...permissions,
      };
    }

    saveDb(db);
    appendAuditLog({
      userId: req.user!.id,
      username: req.user!.username,
      userRole: req.user!.role,
      action: 'ADMIN_UPDATE_USER',
      targetType: 'admin',
      targetId: target.id,
      detail: `Updated user "${target.username}" (blocked=${target.blocked}, role=${target.role})`,
    });

    res.json({ user: toPublicUser(target) });
  });

  app.patch('/api/admin/settings', authMiddleware, adminMiddleware, (req: AuthedRequest, res) => {
    const db = loadDb();
    const patch = req.body as Partial<typeof db.settings>;
    db.settings = {
      ...db.settings,
      ...patch,
    };
    saveDb(db);
    appendAuditLog({
      userId: req.user!.id,
      username: req.user!.username,
      userRole: req.user!.role,
      action: 'ADMIN_UPDATE_SETTINGS',
      targetType: 'system',
      detail: `Updated system security & retention settings`,
    });
    res.json({ settings: db.settings });
  });

  app.get('/api/admin/backup', authMiddleware, adminMiddleware, (req: AuthedRequest, res) => {
    const db = loadDb();
    const sanitized = {
      exportedAt: new Date().toISOString(),
      departments: db.departments,
      users: db.users.map(toPublicUser),
      interrogations: db.interrogations,
      settings: db.settings,
      auditLogs: db.auditLogs,
    };
    appendAuditLog({
      userId: req.user!.id,
      username: req.user!.username,
      userRole: req.user!.role,
      action: 'ADMIN_EXPORT_BACKUP',
      targetType: 'system',
      detail: 'Exported system backup archive',
    });
    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="ai-tergovchi-backup-${new Date().toISOString().slice(0, 10)}.json"`
    );
    res.send(JSON.stringify(sanitized, null, 2));
  });

  // --- VITE / STATIC FRONTEND SERVING ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Tergovchi Yordamchisi server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
