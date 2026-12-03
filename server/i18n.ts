import { Request } from 'express';
import { SubjectRole, UiLanguage } from './types.ts';

export function getReqLang(req: Request): UiLanguage {
  const raw = String(req.headers['x-ui-lang'] ?? '').toLowerCase();
  if (raw === 'ru' || raw === 'en' || raw === 'uz') {
    return raw;
  }
  return 'uz';
}

export interface ServerMessages {
  authRequired: string;
  sessionInvalid: string;
  accountDisabled: string;
  adminRequired: string;
  adminAlreadyConfigured: string;
  bootstrapRequired: string;
  defaultAdminName: string;
  defaultAdminRank: string;
  defaultInvestigatorRank: string;
  loginRequired: string;
  invalidCredentials: string;
  invalidUsernamePassword: string;
  accountBlocked: string;
  twoFactorFieldsRequired: string;
  twoFactorExpired: string;
  twoFactorUnavailable: string;
  invalid2faCode: string;
  twoFactorEnforced: string;
  passwordChangeFieldsRequired: string;
  currentPasswordIncorrect: string;
  caseNotFound: string;
  caseAccessDenied: string;
  accessDenied: string;
  createPermissionDenied: string;
  caseCreateFieldsRequired: string;
  defaultInvestigativeBody: string;
  defaultLocation: string;
  phoneShort: string;
  roles: Record<SubjectRole, string>;
  audioFileRequired: string;
  audioStoreFailed: string;
  audioRecordNotFound: string;
  audioReadFailed: string;
  audioChunkRequired: string;
  transcriptionFailed: string;
  textRequired: string;
  translateFailed: string;
  utteranceNotFound: string;
  manualCorrectionReason: string;
  transcriptEmpty: string;
  analysisFailed: string;
  protocolApprovedNote: string;
  protocolUpdatedNote: string;
  exportPermissionDenied: string;
  docxFailed: string;
  pdfFailed: string;
  usernameExists: string;
  passwordAlreadyUsed: string;
  registerRequired: string;
  userNotFound: string;
  cannotBlockSelf: string;
}

export const SERVER_MESSAGES: Record<UiLanguage, ServerMessages> = {
  uz: {
    authRequired: 'Tizimga kirish talab etiladi.',
    sessionInvalid: 'Sessiya muddati tugagan yoki yaroqsiz.',
    accountDisabled: 'Foydalanuvchi hisobi faol emas yoki bloklangan.',
    adminRequired: 'Administrator huquqi talab etiladi.',
    adminAlreadyConfigured: 'Administrator hisobi allaqachon sozlangan.',
    bootstrapRequired: 'Login (kamida 3 belgi), F.I.Sh. va parol (kamida 8 belgi) kiritilishi shart.',
    defaultAdminName: 'Administrator',
    defaultAdminRank: 'Tizim administratori',
    defaultInvestigatorRank: 'Tergovchi',
    loginRequired: 'Login va parolni kiriting.',
    invalidCredentials: 'Login yoki parol noto‘g‘ri.',
    invalidUsernamePassword: 'Login yoki parol noto‘g‘ri.',
    accountBlocked: 'Hisob administrator tomonidan bloklangan.',
    twoFactorFieldsRequired: 'Tasdiqlash kodi va sessiya tokeni talab etiladi.',
    twoFactorExpired: '2FA tasdiqlash muddati tugadi. Qaytadan kiring.',
    twoFactorUnavailable: 'Ikki bosqichli tasdiqlash mavjud emas.',
    invalid2faCode: '6 xonali tasdiqlash kodi noto‘g‘ri.',
    twoFactorEnforced: 'Tizim siyosati bo‘yicha 2FA majburiy etib belgilangan.',
    passwordChangeFieldsRequired: 'Amaldagi parol va yangi parol (kamida 8 belgi) kiritilishi shart.',
    currentPasswordIncorrect: 'Amaldagi parol noto‘g‘ri.',
    caseNotFound: 'So‘roq ishi topilmadi.',
    caseAccessDenied: 'Ushbu tergov materialiga kirish ruxsati yo‘q.',
    accessDenied: 'Kirish taqiqlangan.',
    createPermissionDenied: 'Yangi so‘roq yaratish huquqi berilmagan.',
    caseCreateFieldsRequired: 'Jinoyat ishi raqami va so‘roq qilinayotgan shaxs F.I.Sh. kiritilishi shart.',
    defaultInvestigativeBody: 'Tergov boshqarmasi',
    defaultLocation: 'Tergov xonasi №1',
    phoneShort: 'Tel',
    roles: {
      applicant: 'Arizachi',
      victim: 'Jabrlanuvchi',
      suspect: 'Gumonlanuvchi',
      witness: 'Guvoh',
      attestant: 'Xolis',
    },
    audioFileRequired: 'Audio fayl yuborilishi shart.',
    audioStoreFailed: 'Audioyozuvni saqlashda xatolik yuz berdi.',
    audioRecordNotFound: 'Audioyozuv topilmadi.',
    audioReadFailed: 'Audioyozuvni o‘qishda xatolik yuz berdi.',
    audioChunkRequired: 'Audio qismi yoki fayl talab etiladi.',
    transcriptionFailed: 'Audioyozuvni matnga aylantirish amalga oshmadi.',
    textRequired: 'Matn kiritilishi shart.',
    translateFailed: 'Matnni tarjima qilish amalga oshmadi.',
    utteranceNotFound: 'Nutq bo‘lagi topilmadi.',
    manualCorrectionReason: 'Qo‘lda tahrir qilindi',
    transcriptEmpty: 'Stenogramma bo‘sh. Avval ovoz yozing yoki matn kiriting.',
    analysisFailed: 'AI tahlilini bajarib bo‘lmadi.',
    protocolApprovedNote: 'Bayonnoma rasman tasdiqlandi',
    protocolUpdatedNote: 'Bayonnoma maydonlari yangilandi',
    exportPermissionDenied: 'Hujjat eksport qilish huquqi berilmagan.',
    docxFailed: 'Word (.docx) hujjatini yaratib bo‘lmadi.',
    pdfFailed: 'PDF hujjatini yaratib bo‘lmadi.',
    usernameExists: 'Bunday login allaqachon mavjud.',
    passwordAlreadyUsed:
      'Bu parol boshqa xodim tomonidan band qilingan. Har bir xodim o‘z noyob parolini kiritishi shart.',
    registerRequired: 'F.I.Sh., login (kamida 3 belgi) va parol (kamida 8 belgi) kiritilishi shart.',
    userNotFound: 'Foydalanuvchi topilmadi.',
    cannotBlockSelf: 'O‘z faol administrator hisobingizni bloklay olmaysiz.',
  },
  ru: {
    authRequired: 'Требуется авторизация.',
    sessionInvalid: 'Сессия истекла или недействительна.',
    accountDisabled: 'Учётная запись отключена или недоступна.',
    adminRequired: 'Требуются права администратора.',
    adminAlreadyConfigured: 'Учётная запись администратора уже настроена.',
    bootstrapRequired: 'Необходимы логин (мин. 3 символа), Ф.И.О. и пароль (мин. 8 символов).',
    defaultAdminName: 'Администратор',
    defaultAdminRank: 'Администратор системы',
    defaultInvestigatorRank: 'Следователь',
    loginRequired: 'Введите логин и пароль.',
    invalidCredentials: 'Неверные учётные данные.',
    invalidUsernamePassword: 'Неверный логин или пароль.',
    accountBlocked: 'Учётная запись заблокирована администратором.',
    twoFactorFieldsRequired: 'Требуется код подтверждения и токен.',
    twoFactorExpired: 'Срок проверки 2FA истёк. Войдите снова.',
    twoFactorUnavailable: 'Проверка 2FA недоступна.',
    invalid2faCode: 'Неверный 6-значный код подтверждения.',
    twoFactorEnforced: 'Двухфакторная аутентификация обязательна по политике безопасности.',
    passwordChangeFieldsRequired: 'Необходимы текущий и новый пароль (мин. 8 символов).',
    currentPasswordIncorrect: 'Текущий пароль неверен.',
    caseNotFound: 'Дело допроса не найдено.',
    caseAccessDenied: 'Доступ к материалам этого дела запрещён.',
    accessDenied: 'Доступ запрещён.',
    createPermissionDenied: 'Нет прав на создание допроса.',
    caseCreateFieldsRequired: 'Требуются номер дела и Ф.И.О. допрашиваемого лица.',
    defaultInvestigativeBody: 'Следственное управление',
    defaultLocation: 'Кабинет допроса №1',
    phoneShort: 'Тел.',
    roles: {
      applicant: 'Заявитель',
      victim: 'Потерпевший',
      suspect: 'Подозреваемый',
      witness: 'Свидетель',
      attestant: 'Понятой',
    },
    audioFileRequired: 'Требуется аудиофайл.',
    audioStoreFailed: 'Не удалось сохранить аудиозапись.',
    audioRecordNotFound: 'Аудиозапись не найдена.',
    audioReadFailed: 'Не удалось прочитать аудиозапись.',
    audioChunkRequired: 'Требуется фрагмент или файл аудио.',
    transcriptionFailed: 'Не удалось выполнить транскрипцию аудио.',
    textRequired: 'Необходимо ввести текст.',
    translateFailed: 'Не удалось перевести текст.',
    utteranceNotFound: 'Реплика не найдена.',
    manualCorrectionReason: 'Исправлено вручную',
    transcriptEmpty: 'Стенограмма пуста. Сначала запишите речь или добавьте реплику.',
    analysisFailed: 'Не удалось выполнить AI-анализ.',
    protocolApprovedNote: 'Протокол официально утверждён',
    protocolUpdatedNote: 'Поля протокола обновлены',
    exportPermissionDenied: 'Нет прав на экспорт документов.',
    docxFailed: 'Не удалось сформировать документ Word (.docx).',
    pdfFailed: 'Не удалось сформировать документ PDF.',
    usernameExists: 'Такой логин уже существует.',
    passwordAlreadyUsed:
      'Этот пароль уже используется другим сотрудником. Каждый сотрудник должен задать уникальный пароль.',
    registerRequired: 'Необходимы Ф.И.О., логин (мин. 3 символа) и пароль (мин. 8 символов).',
    userNotFound: 'Пользователь не найден.',
    cannotBlockSelf: 'Нельзя заблокировать собственную активную учётную запись администратора.',
  },
  en: {
    authRequired: 'Authentication required.',
    sessionInvalid: 'Session expired or invalid.',
    accountDisabled: 'Account is disabled or unavailable.',
    adminRequired: 'Administrator privileges required.',
    adminAlreadyConfigured: 'Administrator account is already configured.',
    bootstrapRequired: 'Username (min 3 chars), full name, and password (min 8 chars) are required.',
    defaultAdminName: 'Administrator',
    defaultAdminRank: 'System Administrator',
    defaultInvestigatorRank: 'Investigator',
    loginRequired: 'Username and password are required.',
    invalidCredentials: 'Invalid credentials.',
    invalidUsernamePassword: 'Invalid username or password.',
    accountBlocked: 'Account is blocked by administrator.',
    twoFactorFieldsRequired: 'Verification code and token are required.',
    twoFactorExpired: '2FA challenge expired. Please sign in again.',
    twoFactorUnavailable: '2FA verification unavailable.',
    invalid2faCode: 'Invalid 6-digit verification code.',
    twoFactorEnforced: 'Two-factor authentication is enforced by policy.',
    passwordChangeFieldsRequired: 'Current password and new password (min 8 chars) required.',
    currentPasswordIncorrect: 'Current password is incorrect.',
    caseNotFound: 'Interrogation case not found.',
    caseAccessDenied: 'Access denied to this case file.',
    accessDenied: 'Access denied.',
    createPermissionDenied: 'Permission denied to create interrogations.',
    caseCreateFieldsRequired: 'Case number and questioned person full name are required.',
    defaultInvestigativeBody: 'Investigation Directorate',
    defaultLocation: 'Interrogation Room #1',
    phoneShort: 'Phone',
    roles: {
      applicant: 'Applicant',
      victim: 'Victim',
      suspect: 'Suspect',
      witness: 'Witness',
      attestant: 'Attesting Witness',
    },
    audioFileRequired: 'Audio file is required.',
    audioStoreFailed: 'Failed to store audio.',
    audioRecordNotFound: 'Audio record not found.',
    audioReadFailed: 'Failed to read audio.',
    audioChunkRequired: 'Audio chunk or file is required.',
    transcriptionFailed: 'Transcription failed.',
    textRequired: 'Text is required.',
    translateFailed: 'Failed to translate statement.',
    utteranceNotFound: 'Utterance not found.',
    manualCorrectionReason: 'Manual transcript correction',
    transcriptEmpty: 'Transcript is empty. Record or add statements first.',
    analysisFailed: 'AI analysis failed.',
    protocolApprovedNote: 'Protocol formally approved',
    protocolUpdatedNote: 'Protocol fields updated',
    exportPermissionDenied: 'Document export permission denied.',
    docxFailed: 'DOCX generation failed.',
    pdfFailed: 'PDF generation failed.',
    usernameExists: 'Username already exists.',
    passwordAlreadyUsed:
      'This password is already used by another employee. Every employee must set a unique password.',
    registerRequired: 'Full name, username (min 3 chars), and password (min 8 chars) are required.',
    userNotFound: 'User not found.',
    cannotBlockSelf: 'Cannot block your own active administrator account.',
  },
};
