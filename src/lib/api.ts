import {
  AiAnalysisResult,
  AuditLogEntry,
  Department,
  InterrogationCase,
  LiveAdviceResult,
  PublicUser,
  SpeakerRole,
  SpeechLanguage,
  SubjectProfile,
  SubjectRole,
  SystemSettings,
  TechnicalErrorEntry,
  UiLanguage,
  Utterance,
} from '../types';

// Session token held exclusively in JS memory (never in localStorage/sessionStorage)
let memoryToken: string | null = null;
let memoryUiLang: UiLanguage = 'uz';

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function setApiUiLang(lang: UiLanguage): void {
  memoryUiLang = lang;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('X-Ui-Lang', memoryUiLang);
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const errData = (await res.json()) as { error?: string };
      if (errData.error) message = errData.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function fetchAuthStatus(): Promise<{
  needsSetup: boolean;
  hasEnvAdminOverride: boolean;
  enforceTwoFactor: boolean;
  departments: Department[];
}> {
  return apiFetch('/api/auth/status');
}

export async function bootstrapAdmin(payload: {
  username: string;
  password: string;
  fullName: string;
  rankOrTitle: string;
}): Promise<{
  token: string;
  user: PublicUser;
  departments: Department[];
  settings: SystemSettings;
}> {
  return apiFetch('/api/auth/bootstrap', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function registerAccount(payload: {
  username: string;
  password: string;
  fullName: string;
  rankOrTitle: string;
  departmentId: string;
}): Promise<{
  token: string;
  user: PublicUser;
  departments: Department[];
  settings: SystemSettings;
}> {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function login(payload: {
  username: string;
  password: string;
}): Promise<{
  requiresTwoFactor: boolean;
  challengeToken?: string;
  token?: string;
  user?: PublicUser;
  departments?: Department[];
  settings?: SystemSettings;
}> {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifyTwoFactorLogin(payload: {
  challengeToken: string;
  code: string;
}): Promise<{
  token: string;
  user: PublicUser;
  departments: Department[];
  settings: SystemSettings;
}> {
  return apiFetch('/api/auth/verify-2fa', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchMe(): Promise<{
  user: PublicUser;
  departments: Department[];
  settings: SystemSettings;
}> {
  return apiFetch('/api/auth/me');
}

export async function setupTwoFactor(): Promise<{
  secret: string;
  otpauthUrl: string;
  currentCodePreview: string;
}> {
  return apiFetch('/api/auth/2fa/setup', { method: 'POST' });
}

export async function confirmTwoFactor(payload: {
  code?: string;
  enable: boolean;
}): Promise<{ user: PublicUser }> {
  return apiFetch('/api/auth/2fa/confirm', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean }> {
  return apiFetch('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listInterrogations(): Promise<{ interrogations: InterrogationCase[] }> {
  return apiFetch('/api/interrogations');
}

export async function getInterrogation(id: string): Promise<{ interrogation: InterrogationCase }> {
  return apiFetch(`/api/interrogations/${id}`);
}

export async function createInterrogation(payload: {
  caseNumber: string;
  investigativeBody?: string;
  location?: string;
  subjectFullName: string;
  subjectRole: SubjectRole;
  subjectPhone?: string;
  subjectIdentifier: string;
  subjectAddress: string;
  subjectProfile?: SubjectProfile;
  speechLanguageMode: SpeechLanguage;
  targetTranslationLanguage: UiLanguage;
}): Promise<{ interrogation: InterrogationCase }> {
  return apiFetch('/api/interrogations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateInterrogationState(
  id: string,
  patch: Partial<InterrogationCase>
): Promise<{ interrogation: InterrogationCase }> {
  return apiFetch(`/api/interrogations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function uploadImmutableAudio(params: {
  interrogationId: string;
  blob: Blob;
  durationSec: number;
  interruptionsJson: string;
}): Promise<{ interrogation: InterrogationCase }> {
  const form = new FormData();
  form.append('audio', params.blob, `recording-${Date.now()}.webm`);
  form.append('durationSec', String(params.durationSec));
  form.append('interruptions', params.interruptionsJson);
  return apiFetch(`/api/interrogations/${params.interrogationId}/audio`, {
    method: 'POST',
    body: form,
  });
}

export async function transcribeAudioBlob(params: {
  interrogationId: string;
  blob: Blob;
  defaultSpeaker: SpeakerRole;
  baseOffsetSec: number;
  targetLanguage: UiLanguage;
}): Promise<{ addedUtterances: Utterance[]; interrogation: InterrogationCase }> {
  const form = new FormData();
  form.append('audio', params.blob, `chunk-${Date.now()}.webm`);
  form.append('defaultSpeaker', params.defaultSpeaker);
  form.append('baseOffsetSec', String(params.baseOffsetSec));
  form.append('targetLanguage', params.targetLanguage);
  return apiFetch(`/api/interrogations/${params.interrogationId}/transcribe`, {
    method: 'POST',
    body: form,
  });
}

export async function addManualUtterance(params: {
  interrogationId: string;
  speaker: SpeakerRole;
  text: string;
  startTimeSec: number;
  targetLanguage: UiLanguage;
}): Promise<{ utterance: Utterance; interrogation: InterrogationCase }> {
  return apiFetch(`/api/interrogations/${params.interrogationId}/utterances`, {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function editUtterance(params: {
  interrogationId: string;
  uttId: string;
  originalText: string;
  translatedText: string;
  speaker: SpeakerRole;
  reason?: string;
}): Promise<{ utterance: Utterance; interrogation: InterrogationCase }> {
  return apiFetch(`/api/interrogations/${params.interrogationId}/utterances/${params.uttId}`, {
    method: 'PATCH',
    body: JSON.stringify(params),
  });
}

export async function analyzeInterrogation(
  id: string,
  analysisLanguage: UiLanguage
): Promise<{ analysis: AiAnalysisResult; interrogation: InterrogationCase }> {
  return apiFetch(`/api/interrogations/${id}/analyze`, {
    method: 'POST',
    body: JSON.stringify({ analysisLanguage }),
  });
}

export async function fetchLiveAdvice(
  id: string,
  analysisLanguage: UiLanguage
): Promise<{ liveAdvice: LiveAdviceResult | null; interrogation: InterrogationCase }> {
  return apiFetch(`/api/interrogations/${id}/live-advice`, {
    method: 'POST',
    body: JSON.stringify({ analysisLanguage }),
  });
}

export async function updateProtocol(
  id: string,
  payload: {
    protocolPatch?: Partial<InterrogationCase['protocol']>;
    note?: string;
    approve?: boolean;
  }
): Promise<{ interrogation: InterrogationCase }> {
  return apiFetch(`/api/interrogations/${id}/protocol`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAuthorizedBlob(url: string): Promise<Blob> {
  const headers = new Headers();
  headers.set('X-Ui-Lang', memoryUiLang);
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const errData = (await res.json()) as { error?: string };
      if (errData.error) message = errData.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return res.blob();
}

export async function fetchAdminOverview(): Promise<{
  users: PublicUser[];
  departments: Department[];
  auditLogs: AuditLogEntry[];
  technicalErrors: TechnicalErrorEntry[];
  settings: SystemSettings;
  stats: {
    totalUsers: number;
    activeUsers: number;
    totalInterrogations: number;
    totalAudioFiles: number;
  };
}> {
  return apiFetch('/api/admin/overview');
}

export async function adminCreateUser(payload: {
  username: string;
  password: string;
  fullName: string;
  rankOrTitle: string;
  departmentId: string;
  role: 'admin' | 'investigator';
  permissions: PublicUser['permissions'];
}): Promise<{ user: PublicUser }> {
  return apiFetch('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateUser(
  userId: string,
  patch: Partial<{
    blocked: boolean;
    departmentId: string;
    role: 'admin' | 'investigator';
    permissions: PublicUser['permissions'];
    rankOrTitle: string;
    fullName: string;
  }>
): Promise<{ user: PublicUser }> {
  return apiFetch(`/api/admin/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function adminUpdateSettings(
  patch: Partial<SystemSettings>
): Promise<{ settings: SystemSettings }> {
  return apiFetch('/api/admin/settings', {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}
