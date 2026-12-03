export type UiLanguage = 'uz' | 'ru' | 'en';
export type SpeechLanguage = 'uz' | 'ru' | 'en' | 'mixed';
export type UserRole = 'admin' | 'investigator';
export type SpeakerRole = 'investigator' | 'subject';
export type SubjectRole = 'applicant' | 'victim' | 'suspect' | 'witness' | 'attestant';
export type InterrogationStatus = 'draft' | 'recording' | 'paused' | 'completed' | 'approved';

export interface Department {
  id: string;
  name: Record<UiLanguage, string>;
  code: string;
}

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  rankOrTitle: string;
  departmentId: string;
  role: UserRole;
  passwordHash: string;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  blocked: boolean;
  createdAt: string;
  lastLoginAt?: string;
  permissions: {
    canCreateInterrogation: boolean;
    canExportDocuments: boolean;
    canAccessAllDepartmentCases: boolean;
  };
}

export interface PublicUser {
  id: string;
  username: string;
  fullName: string;
  rankOrTitle: string;
  departmentId: string;
  role: UserRole;
  twoFactorEnabled: boolean;
  blocked: boolean;
  createdAt: string;
  lastLoginAt?: string;
  permissions: UserAccount['permissions'];
}

export interface UtteranceRevision {
  id: string;
  editedBy: string;
  editedByName: string;
  editedAt: string;
  previousOriginalText: string;
  previousTranslatedText: string;
  reason?: string;
}

export interface Utterance {
  id: string;
  speaker: SpeakerRole;
  speakerLabel?: string;
  startTimeSec: number;
  endTimeSec?: number;
  timestampLabel: string;
  detectedLanguage: 'uz' | 'ru' | 'en';
  originalText: string;
  translatedText: string;
  targetLanguage: UiLanguage;
  hasUnclearWords: boolean;
  unclearSegments?: string[];
  edited: boolean;
  revisions: UtteranceRevision[];
}

export interface AudioInterruption {
  id: string;
  timestamp: string;
  elapsedSec: number;
  type: 'mic_disconnect' | 'network_drop' | 'low_quality' | 'call_or_os_interrupt' | 'manual_pause';
  detail: string;
}

export interface AudioRecord {
  id: string;
  interrogationId: string;
  fileName: string;
  mimeType: string;
  durationSec: number;
  sizeBytes: number;
  sha256Hash: string;
  encrypted: boolean;
  createdAt: string;
  immutable: true;
  interruptions: AudioInterruption[];
}

export interface RepetitionFinding {
  id: string;
  summary: string;
  utteranceIds: string[];
  timestamps: string[];
  excerpts: string[];
}

export interface ContradictionFinding {
  id: string;
  severity: 'high' | 'medium';
  summary: string;
  utteranceIdA: string;
  utteranceIdB: string;
  timestampA: string;
  timestampB: string;
  excerptA: string;
  excerptB: string;
}

export interface TimelineEvent {
  id: string;
  dateOrTime: string;
  location: string;
  persons: string[];
  action: string;
  sourceUtteranceId?: string;
}

export interface ExtractedEntities {
  persons: string[];
  datesTimes: string[];
  addresses: string[];
  relationships: string[];
  incidentDetails: string[];
  repeatedFacts: string[];
  needsClarification: string[];
}

export interface AiAnalysisResult {
  analyzedAt: string;
  analysisLanguage: UiLanguage;
  repetitions: RepetitionFinding[];
  contradictions: ContradictionFinding[];
  recommendedQuestions: string[];
  timeline: TimelineEvent[];
  entities: ExtractedEntities;
}

export interface ProtocolRevision {
  id: string;
  version: number;
  editedBy: string;
  editedByName: string;
  editedAt: string;
  note: string;
  snapshotSummary: string;
}

export interface ProtocolDocument {
  investigativeBody: string;
  caseNumber: string;
  interrogationDate: string;
  startTime: string;
  endTime: string;
  location: string;
  investigatorInfo: string;
  subjectInfo: string;
  proceduralNotes: string;
  draftStatus: 'draft' | 'approved';
  approvedAt?: string;
  approvedBy?: string;
  revisions: ProtocolRevision[];
}

export interface SubjectProfile {
  birthDate?: string;
  citizenship?: string;
  maritalStatus?: string;
  occupation?: string;
  convictionCount?: number;
  convictionHistory?: string;
  previousOffenses?: string;
  additionalNotes?: string;
}

export interface LiveAdviceItem {
  id: string;
  question: string;
  reason: string;
  priority: 'high' | 'normal';
}

export interface LiveAdviceResult {
  updatedAt: string;
  language: UiLanguage;
  focusSummary: string;
  suggestions: LiveAdviceItem[];
}

export interface InterrogationCase {
  id: string;
  caseNumber: string;
  investigativeBody: string;
  departmentId: string;
  location: string;
  investigatorId: string;
  investigatorName: string;
  investigatorRank: string;
  subjectFullName: string;
  subjectRole: SubjectRole;
  subjectPhone?: string;
  subjectIdentifier: string;
  subjectAddress: string;
  subjectProfile?: SubjectProfile;
  speechLanguageMode: SpeechLanguage;
  targetTranslationLanguage: UiLanguage;
  status: InterrogationStatus;
  startedAt: string;
  endedAt?: string;
  durationSec: number;
  utterances: Utterance[];
  audioRecords: AudioRecord[];
  analysis: AiAnalysisResult | null;
  liveAdvice?: LiveAdviceResult | null;
  protocol: ProtocolDocument;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  username: string;
  userRole: UserRole;
  action: string;
  targetType: 'auth' | 'interrogation' | 'audio' | 'transcript' | 'document' | 'admin' | 'system';
  targetId?: string;
  detail: string;
}

export interface TechnicalErrorEntry {
  id: string;
  timestamp: string;
  source: string;
  message: string;
  userId?: string;
}

export interface SystemSettings {
  enforceTwoFactor: boolean;
  allowAdminCaseAccess: boolean;
  defaultSpeechMode: SpeechLanguage;
  defaultTranslationLanguage: UiLanguage;
  audioEncryptionEnabled: boolean;
  retentionDays: number;
}

export interface DatabaseState {
  users: UserAccount[];
  departments: Department[];
  interrogations: InterrogationCase[];
  auditLogs: AuditLogEntry[];
  technicalErrors: TechnicalErrorEntry[];
  settings: SystemSettings;
}
