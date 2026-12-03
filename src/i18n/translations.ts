import { UiLanguage } from '../types';

export interface TranslationDict {
  pageTitle: string;
  brandName: string;
  nav: {
    dashboard: string;
    studio: string;
    history: string;
    archive: string;
    documents: string;
    settings: string;
    admin: string;
    signOut: string;
    menu: string;
  };
  topBar: {
    startInterrogation: string;
    uiLanguageLabel: string;
    offlineBadge: string;
    onlineSynced: string;
    syncPending: string;
    themeLight: string;
    themeDark: string;
  };
  auth: {
    tabSignIn: string;
    tabNewAccount: string;
    tabAdmin: string;
    setupTitle: string;
    setupSubtitle: string;
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    adminLoginTitle: string;
    adminLoginSubtitle: string;
    twoFactorTitle: string;
    twoFactorSubtitle: string;
    username: string;
    password: string;
    uniquePasswordHint: string;
    fullName: string;
    fullNamePlaceholder: string;
    rankOrTitle: string;
    rankPlaceholder: string;
    investigatorRankPlaceholder: string;
    departmentLabel: string;
    code2fa: string;
    claimAdminBtn: string;
    signInBtn: string;
    registerBtn: string;
    verify2faBtn: string;
    backToLogin: string;
    envOverrideNote: string;
    securityFooter: string;
  };
  dashboard: {
    heading: string;
    subheading: string;
    totalCases: string;
    activeOrDraft: string;
    recordedAudio: string;
    approvedProtocols: string;
    recentCases: string;
    subjectListTitle: string;
    colIndex: string;
    colFullName: string;
    colPassportId: string;
    colActions: string;
    emptyTitle: string;
    emptySubtitle: string;
    openCase: string;
    workflowTitle: string;
    workflowSteps: string[];
    quickActionsTitle: string;
    quickActions: {
      newTitle: string;
      newDesc: string;
      historyTitle: string;
      historyDesc: string;
      docsTitle: string;
      docsDesc: string;
    };
    dossier: {
      title: string;
      subtitle: string;
      personalSection: string;
      legalSection: string;
      interrogationsSection: string;
      optionalProfileToggle: string;
      fullName: string;
      passportId: string;
      proceduralRole: string;
      phone: string;
      address: string;
      birthDate: string;
      citizenship: string;
      maritalStatus: string;
      occupation: string;
      convictionCount: string;
      convictionNone: string;
      convictionTimesSuffix: string;
      convictionHistory: string;
      convictionHistoryPlaceholder: string;
      previousOffenses: string;
      previousOffensesPlaceholder: string;
      additionalNotes: string;
      additionalNotesPlaceholder: string;
      notSpecified: string;
      editBtn: string;
      saveBtn: string;
      cancelBtn: string;
      closeBtn: string;
      saveError: string;
      caseNumber: string;
      date: string;
      investigator: string;
      status: string;
      duration: string;
      qaCount: string;
      audioCount: string;
      viewDetailsHint: string;
    };
  };
  studio: {
    newCaseTitle: string;
    newCaseSubtitle: string;
    formSteps: {
      caseInfo: string;
      subjectInfo: string;
      languageInfo: string;
    };
    caseNumber: string;
    caseNumberPlaceholder: string;
    investigativeBody: string;
    investigativeBodyPlaceholder: string;
    location: string;
    locationPlaceholder: string;
    subjectFullName: string;
    subjectFullNamePlaceholder: string;
    subjectRole: string;
    subjectPhone: string;
    subjectPhonePlaceholder: string;
    subjectIdentifier: string;
    subjectIdentifierPlaceholder: string;
    subjectAddress: string;
    subjectAddressPlaceholder: string;
    speechLanguageMode: string;
    targetTranslationLanguage: string;
    roles: {
      applicant: string;
      victim: string;
      suspect: string;
      witness: string;
      attestant: string;
    };
    speechModes: {
      mixed: string;
      uz: string;
      ru: string;
      en: string;
    };
    shortLangs: {
      mixed: string;
      uz: string;
      ru: string;
      en: string;
    };
    createAndOpenBtn: string;
    startRecordingBtn: string;
    pauseRecordingBtn: string;
    resumeRecordingBtn: string;
    endRecordingBtn: string;
    uploadAudioBtn: string;
    runAnalysisBtn: string;
    openDocumentBtn: string;
    micStatusReady: string;
    micStatusRecording: string;
    micStatusPaused: string;
    micStatusError: string;
    lowQualityWarning: string;
    interruptionWarning: string;
    offlineCachedNotice: string;
    pausedByInvestigator: string;
    interruptionTypes: {
      mic_disconnect: string;
      network_drop: string;
      low_quality: string;
      call_or_os_interrupt: string;
      manual_pause: string;
    };
    speakerLabel: string;
    speakerInvestigator: string;
    speakerSubject: string;
    manualEntryPlaceholder: string;
    sendStatementBtn: string;
    transcribingStatus: string;
    analyzingStatus: string;
    liveAdviceTitle: string;
    liveAdviceAskLabel: string;
    liveAdviceUpdating: string;
    liveAdviceEmpty: string;
    convertPdfBtn: string;
    convertingPdf: string;
    tabs: {
      transcript: string;
      analysis: string;
      audio: string;
    };
    transcriptTitle: string;
    transcriptEmpty: string;
    emptyGuideSteps: string[];
    originalLabel: string;
    translationLabel: string;
    unclearBadge: string;
    editedBadge: string;
    editBtn: string;
    saveEditBtn: string;
    cancelBtn: string;
    editReasonPlaceholder: string;
    revisionHistory: string;
    playFromHere: string;
    audioPlayerTitle: string;
    audioTakeLabel: string;
    immutableNotice: string;
    interruptionsLogTitle: string;
    noInterruptions: string;
    analysisTitle: string;
    analysisDisclaimer: string;
    analysisEmpty: string;
    contradictionsTitle: string;
    noContradictions: string;
    repetitionsTitle: string;
    noRepetitions: string;
    recommendedQuestionsTitle: string;
    copyQuestion: string;
    copied: string;
    timelineTitle: string;
    entitiesTitle: string;
    entityGroups: {
      persons: string;
      datesTimes: string;
      addresses: string;
      relationships: string;
      incidentDetails: string;
      repeatedFacts: string;
      needsClarification: string;
    };
  };
  history: {
    heading: string;
    searchPlaceholder: string;
    filterAll: string;
    filterRecording: string;
    filterCompleted: string;
    filterApproved: string;
    colCase: string;
    colSubject: string;
    colDate: string;
    colDuration: string;
    colLanguages: string;
    colStatus: string;
    colActions: string;
    openStudio: string;
    openProtocol: string;
    noResults: string;
  };
  archive: {
    heading: string;
    subheading: string;
    colFile: string;
    colCase: string;
    colDuration: string;
    colSize: string;
    colHash: string;
    colSecurity: string;
    colActions: string;
    encryptedLabel: string;
    immutableLabel: string;
    listenBtn: string;
    empty: string;
  };
  documents: {
    heading: string;
    subheading: string;
    selectCase: string;
    downloadDocx: string;
    downloadPdf: string;
    downloadingPdf: string;
    printPdf: string;
    saveDraftBtn: string;
    approveBtn: string;
    reopenDraftBtn: string;
    draftLabel: string;
    approvedLabel: string;
    draftNotice: string;
    templateHeader: string;
    fields: {
      investigativeBody: string;
      caseNumber: string;
      interrogationDate: string;
      startTime: string;
      endTime: string;
      location: string;
      investigatorInfo: string;
      subjectInfo: string;
      proceduralNotes: string;
      editNote: string;
    };
    qaSectionTitle: string;
    audioLinkLabel: string;
    revisionsTitle: string;
    noRevisions: string;
    versionPrefix: string;
    empty: string;
  };
  settings: {
    heading: string;
    profileTitle: string;
    twoFactorTitle: string;
    twoFactorDesc: string;
    enable2faBtn: string;
    disable2faBtn: string;
    setup2faStep: string;
    totpSecretLabel: string;
    totpPreviewLabel: string;
    confirmCodePlaceholder: string;
    confirm2faBtn: string;
    passwordTitle: string;
    currentPassword: string;
    newPassword: string;
    updatePasswordBtn: string;
    passwordUpdated: string;
  };
  admin: {
    heading: string;
    subheading: string;
    tabs: {
      users: string;
      audit: string;
      errors: string;
      system: string;
    };
    createUserTitle: string;
    roleLabel: string;
    roleInvestigator: string;
    roleAdmin: string;
    departmentLabel: string;
    permCreate: string;
    permExport: string;
    permDeptAll: string;
    createUserBtn: string;
    blockBtn: string;
    unblockBtn: string;
    blockedStatus: string;
    activeStatus: string;
    auditTitle: string;
    auditDetailCol: string;
    auditActions: Record<string, string>;
    errorsTitle: string;
    noErrors: string;
    systemTitle: string;
    enforce2fa: string;
    allowAdminCaseAccess: string;
    allowAdminCaseAccessDesc: string;
    audioEncryption: string;
    retentionDays: string;
    saveSettingsBtn: string;
    downloadBackupBtn: string;
  };
  statusLabels: {
    draft: string;
    recording: string;
    paused: string;
    completed: string;
    approved: string;
  };
  locale: string;
  errors: {
    setupFailed: string;
    loginFailed: string;
    registerFailed: string;
    verifyFailed: string;
    createCaseFailed: string;
    transcriptionFailed: string;
    audioUploadFailed: string;
    translateStatementFailed: string;
    saveEditFailed: string;
    analysisFailed: string;
    streamAudioFailed: string;
    updateProtocolFailed: string;
    docxExportFailed: string;
    pdfExportFailed: string;
    twoFaSetupFailed: string;
    invalidCode: string;
    disableTwoFaFailed: string;
    passwordUpdateFailed: string;
    adminLoadFailed: string;
    createUserFailed: string;
    updateFailed: string;
    departmentUpdateFailed: string;
    settingsUpdateFailed: string;
    backupFailed: string;
  };
}

export const TRANSLATIONS: Record<UiLanguage, TranslationDict> = {
  uz: {
    pageTitle: 'AI Tergovchi Yordamchisi',
    brandName: 'AI Tergovchi',
    nav: {
      dashboard: 'Bosh sahifa',
      studio: 'Yangi so‘roq',
      history: 'So‘roqlar tarixi',
      archive: 'Audio arxiv',
      documents: 'Word va PDF hujjatlar',
      settings: 'Sozlamalar',
      admin: 'Administrator',
      signOut: 'Chiqish',
      menu: 'Menyu',
    },
    topBar: {
      startInterrogation: 'So‘roqni boshlash',
      uiLanguageLabel: 'Interfeys tili',
      offlineBadge: 'Oflayn rejim — audio qurilmada saqlanmoqda',
      onlineSynced: 'Sinxronlangan',
      syncPending: 'Sinxronlash kutilmoqda',
      themeLight: 'Yorug‘ mavzu',
      themeDark: 'Qora mavzu',
    },
    auth: {
      tabSignIn: 'Kirish',
      tabNewAccount: 'Yangi hisob',
      tabAdmin: 'Administrator',
      setupTitle: 'Tizim administratorini ro‘yxatdan o‘tkazish',
      setupSubtitle:
        'Birinchi ishga tushirishda asosiy administrator hisobini yarating. Shundan so‘ng tergovchilar uchun alohida hisoblar ochishingiz mumkin.',
      loginTitle: 'Tizimga kirish',
      loginSubtitle: 'Avvaldan ochilgan tergovchi hisobingiz (login va parol) orqali tizimga kiring.',
      registerTitle: 'Yangi xodim hisobi ochish',
      registerSubtitle:
        'Har bir xodim o‘z shaxsiy hisobini va boshqa xodimlarnikidan farq qiluvchi noyob parolni o‘rnatishi shart.',
      adminLoginTitle: 'Administrator kirishi',
      adminLoginSubtitle: 'Tizim boshqaruvi, foydalanuvchilar nazorati va audit bo‘limiga kirish.',
      twoFactorTitle: 'Ikki bosqichli autentifikatsiya',
      twoFactorSubtitle: 'Autentifikator ilovasidagi 6 xonali tasdiqlash kodini kiriting.',
      username: 'Login',
      password: 'Parol',
      uniquePasswordHint: 'Kamida 8 belgi. Boshqa xodim ishlatayotgan parol qabul qilinmaydi.',
      fullName: 'F.I.Sh.',
      fullNamePlaceholder: 'Karimov Jasur Rustamovich',
      rankOrTitle: 'Lavozimi / unvoni',
      rankPlaceholder: 'Bo‘lim boshlig‘i / Tizim administratori',
      investigatorRankPlaceholder: 'Katta tergovchi',
      departmentLabel: 'Bo‘lim',
      code2fa: '6 xonali tasdiqlash kodi',
      claimAdminBtn: 'Administrator hisobini yaratish',
      signInBtn: 'Kirish',
      registerBtn: 'Yangi hisob yaratish',
      verify2faBtn: 'Tasdiqlash',
      backToLogin: 'Orqaga qaytish',
      envOverrideNote: 'Administrator paroli tizim muhiti orqali belgilangan.',
      securityFooter: 'Audioyozuvlar shifrlangan va o‘zgarmas SHA-256 nazorati ostida saqlanadi.',
    },
    dashboard: {
      heading: 'Tergov ish stoli',
      subheading: 'Audioyozuv, ko‘p tilli transkripsiya, AI tahlil va protsessual bayonnoma tayyorlash',
      totalCases: 'Jami so‘roqlar',
      activeOrDraft: 'Jarayondagi ishlar',
      recordedAudio: 'Saqlangan audio yozuvlar',
      approvedProtocols: 'Tasdiqlangan bayonlar',
      recentCases: 'Oxirgi so‘roqlar',
      subjectListTitle: 'So‘roq qilingan shaxslar ro‘yxati',
      colIndex: '№',
      colFullName: 'Ismi va familiyasi',
      colPassportId: 'Pasport / ID raqami',
      colActions: 'Amallar',
      emptyTitle: 'Hozircha so‘roq yozuvlari mavjud emas',
      emptySubtitle:
        'Yangi so‘roq yaratib audioyozuvni boshlang. Tizim nutqni matnga aylantiradi, tarjima qiladi va bayonnoma loyihasini tayyorlaydi.',
      openCase: 'Ochish',
      workflowTitle: 'Tizim qanday ishlaydi?',
      workflowSteps: [
        'Yangi so‘roq yarating, shaxs ma’lumotlari va tillarni tanlang.',
        '«So‘roqni boshlash» tugmasini bosing — ovoz avtomatik yoziladi.',
        'AI gaplarni tergovchi va shaxsga ajratib, real vaqtda tarjima qiladi.',
        'Takrorlar, qarama-qarshiliklar va tavsiya savollarni ko‘ring.',
        'Tayyor Word (.docx) yoki PDF bayonnomani yuklab oling.',
      ],
      quickActionsTitle: 'Tezkor bo‘limlar',
      quickActions: {
        newTitle: '1. Yangi so‘roq boshlash',
        newDesc: 'Shaxs ma’lumotini kiriting va audio yozuvni boshlang',
        historyTitle: '2. So‘roqlar tarixi',
        historyDesc: 'Avvalgi ishlar, stenogramma va tahlillarni ko‘ring',
        docsTitle: '3. Word va PDF bayonnoma',
        docsDesc: 'Tayyor hujjatni tahrirlang va yuklab oling',
      },
      dossier: {
        title: 'Shaxs haqida to‘liq ma’lumotlar',
        subtitle: 'So‘roq qilingan shaxsning shaxsiy, huquqiy va sudlanganlik ma’lumotlari',
        personalSection: 'Shaxsiy ma’lumotlar',
        legalSection: 'Sudlanganlik va huquqiy holat',
        interrogationsSection: 'Tizimdagi so‘roqlari',
        optionalProfileToggle: 'Qo‘shimcha shaxsiy va sudlanganlik ma’lumotlari (ixtiyoriy)',
        fullName: 'Ismi va familiyasi (F.I.Sh.)',
        passportId: 'Pasport / ID raqami',
        proceduralRole: 'Protsessual maqomi',
        phone: 'Telefon raqami',
        address: 'Yashash manzili',
        birthDate: 'Tug‘ilgan sanasi',
        citizenship: 'Fuqaroligi',
        maritalStatus: 'Oilaviy ahvoli',
        occupation: 'Ish joyi va lavozimi',
        convictionCount: 'Necha marta sudlanganligi',
        convictionNone: 'Sudlanmagan (0 marta)',
        convictionTimesSuffix: 'marta sudlangan',
        convictionHistory: 'Avvalgi sudlanganlik tafsilotlari',
        convictionHistoryPlaceholder: 'Masalan: 2021-yil JK 168-moddasi 2-qismi...',
        previousOffenses: 'Avvalgi ma’muriy / boshqa huquqbuzarliklar',
        previousOffensesPlaceholder: 'Ma’muriy javobgarlik yoki oldingi tekshiruvlar...',
        additionalNotes: 'Qo‘shimcha ma’lumotlar',
        additionalNotesPlaceholder: 'Alohida belgilar, qo‘shimcha qaydlar...',
        notSpecified: 'Kiritilmagan',
        editBtn: 'Ma’lumotlarni tahrirlash',
        saveBtn: 'Saqlash',
        cancelBtn: 'Bekor qilish',
        closeBtn: 'Yopish',
        saveError: 'Shaxs ma’lumotlarini saqlab bo‘lmadi.',
        caseNumber: 'Ish raqami',
        date: 'Sana',
        investigator: 'Tergovchi',
        status: 'Holati',
        duration: 'Davomiylik',
        qaCount: 'Savol-javoblar',
        audioCount: 'Audio yozuvlar',
        viewDetailsHint: 'To‘liq ma’lumot',
      },
    },
    studio: {
      newCaseTitle: 'Yangi so‘roq yaratish',
      newCaseSubtitle: 'Quyidagi 3 bosqichni to‘ldiring va so‘roq studiyasini oching',
      formSteps: {
        caseInfo: '1. Ish ma’lumotlari',
        subjectInfo: '2. So‘roq qilinayotgan shaxs ma’lumotlari',
        languageInfo: '3. Nutq va tarjima tillari',
      },
      caseNumber: 'Jinoyat ishi / material raqami',
      caseNumberPlaceholder: 'JI-2026/0418',
      investigativeBody: 'Tergov organi nomi',
      investigativeBodyPlaceholder: 'Andijon viloyati IIB Tergov boshqarmasi',
      location: 'So‘roq o‘tkazilgan joy',
      locationPlaceholder: '204-xona',
      subjectFullName: 'So‘roq qilinayotgan shaxs F.I.Sh.',
      subjectFullNamePlaceholder: 'Alimov Sardor Bahromovich',
      subjectRole: 'Protsessual maqomi',
      subjectPhone: 'Telefon raqami',
      subjectPhonePlaceholder: '+998 90 123 45 67',
      subjectIdentifier: 'Pasport / ID yoki tug‘ilgan sana',
      subjectIdentifierPlaceholder: 'AA 1234567',
      subjectAddress: 'Yashash manzili',
      subjectAddressPlaceholder: 'Andijon shahri...',
      speechLanguageMode: 'So‘roqdagi nutq tili',
      targetTranslationLanguage: 'Tarjima tili (ekran va bayonnoma)',
      roles: {
        applicant: 'Arizachi',
        victim: 'Jabrlanuvchi',
        suspect: 'Gumonlanuvchi',
        witness: 'Guvoh',
        attestant: 'Xolis',
      },
      speechModes: {
        mixed: 'Aralash tillar (O‘zbek + Rus + Ingliz)',
        uz: 'O‘zbek tili',
        ru: 'Rus tili',
        en: 'Ingliz tili',
      },
      shortLangs: {
        mixed: 'Aralash',
        uz: 'O‘zbekcha',
        ru: 'Ruscha',
        en: 'Inglizcha',
      },
      createAndOpenBtn: 'So‘roqni yaratish va studiyani ochish',
      startRecordingBtn: 'So‘roqni boshlash',
      pauseRecordingBtn: 'Vaqtincha to‘xtatish',
      resumeRecordingBtn: 'Davom ettirish',
      endRecordingBtn: 'So‘roqni yakunlash',
      uploadAudioBtn: 'Audio fayl yuklash',
      runAnalysisBtn: 'AI tahlilini boshlash',
      openDocumentBtn: 'Bayonnoma (Word / PDF)',
      micStatusReady: 'Mikrofon tayyor',
      micStatusRecording: 'Yozib olinmoqda',
      micStatusPaused: 'Vaqtincha to‘xtatilgan',
      micStatusError: 'Mikrofon ulanmadi',
      lowQualityWarning: 'Diqqat: Audio signali juda past yoki shovqin yuqori.',
      interruptionWarning: 'Ogohlantirish: Audioyozuv yoki tarmoq uzilishi qayd etildi.',
      offlineCachedNotice: 'Tarmoq uzildi. Audio qurilmada vaqtincha saqlandi va tiklanganda sinxronlanadi.',
      pausedByInvestigator: 'Tergovchi tomonidan vaqtincha to‘xtatildi',
      interruptionTypes: {
        mic_disconnect: 'Mikrofon uzilishi',
        network_drop: 'Internet uzilishi',
        low_quality: 'Audio sifati pasayishi',
        call_or_os_interrupt: 'Tizim yoki qo‘ng‘iroq uzilishi',
        manual_pause: 'Vaqtincha to‘xtatish',
      },
      speakerLabel: 'Faol so‘zlovchi',
      speakerInvestigator: 'Tergovchi',
      speakerSubject: 'So‘roq qilinayotgan shaxs',
      manualEntryPlaceholder: 'Qo‘shimcha bayonot yoki izoh kiritish (avtomatik tarjima qilinadi)...',
      sendStatementBtn: 'Kiritish va tarjima qilish',
      transcribingStatus: 'Audio matnga aylantirilmoqda va tarjima qilinmoqda...',
      analyzingStatus: 'Sun’iy intellekt tahlil qilmoqda...',
      liveAdviceTitle: 'AI jonli maslahatchi',
      liveAdviceAskLabel: 'Shunday deb so‘rab ko‘ring:',
      liveAdviceUpdating: 'Savol-javoblar tahlil qilinmoqda...',
      liveAdviceEmpty:
        'Ovoz yozilishi bilan AI savol-javoblarni avtomatik tahlil qilib, shu yerda qo‘shimcha savollar taklif qiladi.',
      convertPdfBtn: 'PDF ga aylantirish',
      convertingPdf: 'PDF yaratilmoqda...',
      tabs: {
        transcript: 'Transkripsiya va tarjima',
        analysis: 'AI tahlil va savollar',
        audio: 'Asl audio va uzilishlar',
      },
      transcriptTitle: 'Savol-javoblar stenogrammasi',
      transcriptEmpty: 'Yozuvni boshlang yoki audio fayl yuklang. Har bir gap vaqti, tili va tarjimasi bilan shu yerda chiqadi.',
      emptyGuideSteps: [
        'Yuqoridagi qizil «So‘roqni boshlash» tugmasini bosing (yoki tayyor audio yuklang).',
        'Tergovchi va shaxs gapirganda nutq avtomatik matnga aylanadi va tarjima qilinadi.',
        'Yakunlangach «AI tahlilini boshlash» va «Bayonnoma» tugmalaridan foydalaning.',
      ],
      originalLabel: 'Original',
      translationLabel: 'Tarjima',
      unclearBadge: 'Tushunarsiz so‘z belgilandi',
      editedBadge: 'Tahrirlangan',
      editBtn: 'Tahrirlash',
      saveEditBtn: 'Saqlash',
      cancelBtn: 'Bekor qilish',
      editReasonPlaceholder: 'Tahrirlash sababi (ixtiyoriy)',
      revisionHistory: 'Tahrirlar tarixi',
      playFromHere: 'Shu joydan tinglash',
      audioPlayerTitle: 'Asl o‘zgarmas audioyozuv bilan solishtirish',
      audioTakeLabel: 'Audioyozuv',
      immutableNotice: 'Asl audioyozuv o‘zgarmas shaklda shifrlanib saqlanadi. Matn tahrirlari audio faylga ta’sir qilmaydi.',
      interruptionsLogTitle: 'Audioyozuv uzilishlari va sifat ogohlantirishlari',
      noInterruptions: 'Texnik uzilishlar qayd etilmagan.',
      analysisTitle: 'Sun’iy intellekt tahlil xulosasi',
      analysisDisclaimer:
        'Muhim eslatma: Tizim ovoz ohangi, hayajon yoki pauzaga qarab yolg‘onni aniqlamaydi. Faqat matndagi takrorlar, qarama-qarshiliklar va aniqlashtirish talab qiluvchi holatlarni ko‘rsatadi. Yakuniy baholash tergovchining vakolatida qoladi.',
      analysisEmpty: 'Tahlil o‘tkazish uchun kamida bir nechta savol-javob mavjud bo‘lishi kerak.',
      contradictionsTitle: 'Aniqlangan qarama-qarshi javoblar',
      noContradictions: 'Qarama-qarshi javoblar aniqlanmadi.',
      repetitionsTitle: 'Takrorlangan gaplar',
      noRepetitions: 'Mazmunan takrorlangan gaplar aniqlanmadi.',
      recommendedQuestionsTitle: 'Tergovchiga tavsiya etiladigan qo‘shimcha savollar',
      copyQuestion: 'Nusxalash',
      copied: 'Nusxalandi',
      timelineTitle: 'Voqealar ketma-ketligi (Xronologiya)',
      entitiesTitle: 'Ajratilgan muhim ma’lumotlar',
      entityGroups: {
        persons: 'Ism va familiyalar',
        datesTimes: 'Sana va vaqtlar',
        addresses: 'Manzillar',
        relationships: 'Shaxslar o‘rtasidagi aloqalar',
        incidentDetails: 'Voqea tafsilotlari',
        repeatedFacts: 'Takrorlangan ma’lumotlar',
        needsClarification: 'Aniqlashtirish talab qiladigan javoblar',
      },
    },
    history: {
      heading: 'So‘roqlar tarixi',
      searchPlaceholder: 'Ish raqami, shaxs F.I.Sh. yoki joy bo‘yicha qidirish...',
      filterAll: 'Barchasi',
      filterRecording: 'Jarayonda',
      filterCompleted: 'Yakunlangan',
      filterApproved: 'Tasdiqlangan',
      colCase: 'Ish raqami',
      colSubject: 'So‘roq qilinayotgan shaxs',
      colDate: 'Sana',
      colDuration: 'Davomiylik',
      colLanguages: 'Nutq / Tarjima',
      colStatus: 'Holati',
      colActions: 'Amallar',
      openStudio: 'Studiyani ochish',
      openProtocol: 'Bayonnoma',
      noResults: 'So‘roqlar topilmadi.',
    },
    archive: {
      heading: 'Audio arxiv',
      subheading: 'Barcha asl audioyozuvlar shifrlangan va SHA-256 yaxlitlik nazorati bilan saqlanadi',
      colFile: 'Fayl',
      colCase: 'Jinoyat ishi',
      colDuration: 'Davomiylik',
      colSize: 'Hajmi',
      colHash: 'SHA-256 nazorat kodi',
      colSecurity: 'Himoya holati',
      colActions: 'Tinglash',
      encryptedLabel: 'AES-256 Shifrlangan',
      immutableLabel: 'O‘zgarmas asl nusxa',
      listenBtn: 'Tinglash',
      empty: 'Saqlangan audioyozuvlar hali mavjud emas.',
    },
    documents: {
      heading: 'Word va PDF bayonnomalar',
      subheading: 'Avtomatik shakllantirilgan protsessual bayonnoma loyihalarini tahrirlash, chop etish va yuklab olish',
      selectCase: 'So‘roqni tanlang',
      downloadDocx: 'Word (.docx) yuklab olish',
      downloadPdf: 'PDF (.pdf) yuklab olish',
      downloadingPdf: 'PDF tayyorlanmoqda...',
      printPdf: 'Chop etish',
      saveDraftBtn: 'O‘zgarishlarni saqlash',
      approveBtn: 'Bayonnomani tasdiqlash',
      reopenDraftBtn: 'Loyihaga qaytarish',
      draftLabel: 'LOYIHA',
      approvedLabel: 'TASDIQLANGAN',
      draftNotice:
        'Ushbu hujjat dastlabki loyiha hisoblanadi. Tergovchi uni tekshirishi va amaldagi protsessual talablar asosida rasmiylashtirishi kerak.',
      templateHeader: 'SO‘ROQ BAYONNOMASI',
      fields: {
        investigativeBody: 'Tergov organi nomi',
        caseNumber: 'Jinoyat ishi / material raqami',
        interrogationDate: 'So‘roq sanasi',
        startTime: 'Boshlangan vaqt',
        endTime: 'Yakunlangan vaqt',
        location: 'So‘roq o‘tkazilgan joy',
        investigatorInfo: 'Tergovchi ma’lumotlari',
        subjectInfo: 'So‘roq qilinayotgan shaxs ma’lumotlari',
        proceduralNotes: 'Zarur protsessual qaydlar',
        editNote: 'O‘zgartirish izohi',
      },
      qaSectionTitle: 'Savollar, original javoblar va tarjimalar',
      audioLinkLabel: 'Bog‘langan asl audioyozuv',
      revisionsTitle: 'Hujjat o‘zgartirishlar tarixi',
      noRevisions: 'Hali o‘zgartirishlar kiritilmagan.',
      versionPrefix: 'Tahrir',
      empty: 'Bayonnoma shakllantirish uchun avval so‘roq yarating.',
    },
    settings: {
      heading: 'Foydalanuvchi sozlamalari',
      profileTitle: 'Hisob ma’lumotlari',
      twoFactorTitle: 'Ikki bosqichli autentifikatsiya (2FA)',
      twoFactorDesc: 'Hisobingizni qo‘shimcha 6 xonali TOTP kodi orqali himoyalang.',
      enable2faBtn: '2FA ni yoqish',
      disable2faBtn: '2FA ni o‘chirish',
      setup2faStep: 'Quyidagi maxfiy kalitni autentifikator ilovasiga kiriting va 6 xonali kodni tasdiqlang:',
      totpSecretLabel: 'TOTP maxfiy kalit',
      totpPreviewLabel: 'Joriy tasdiqlash kodi',
      confirmCodePlaceholder: '6 xonali kod',
      confirm2faBtn: '2FA ni faollashtirish',
      passwordTitle: 'Parolni o‘zgartirish',
      currentPassword: 'Amaldagi parol',
      newPassword: 'Yangi parol (kamida 8 belgi)',
      updatePasswordBtn: 'Parolni yangilash',
      passwordUpdated: 'Parol muvaffaqiyatli yangilandi.',
    },
    admin: {
      heading: 'Administrator paneli',
      subheading: 'Foydalanuvchilar, bo‘limlar, huquqlar, audit jurnali va zaxira nusxalarini boshqarish',
      tabs: {
        users: 'Foydalanuvchilar',
        audit: 'Harakatlar jurnali',
        errors: 'Texnik xatolar',
        system: 'Tizim va zaxira',
      },
      createUserTitle: 'Yangi foydalanuvchi yaratish',
      roleLabel: 'Rol',
      roleInvestigator: 'Tergovchi',
      roleAdmin: 'Administrator',
      departmentLabel: 'Bo‘lim',
      permCreate: 'So‘roq yaratish',
      permExport: 'Hujjat eksport qilish',
      permDeptAll: 'Bo‘limdagi barcha ishlarni ko‘rish',
      createUserBtn: 'Foydalanuvchi yaratish',
      blockBtn: 'Bloklash',
      unblockBtn: 'Faollashtirish',
      blockedStatus: 'Bloklangan',
      activeStatus: 'Faol',
      auditTitle: 'Foydalanuvchi harakatlari auditi',
      auditDetailCol: 'Tafsilot',
      auditActions: {
        ADMIN_BOOTSTRAP: 'Administrator yaratildi',
        USER_REGISTER: 'Yangi xodim ro‘yxatdan o‘tdi',
        LOGIN_SUCCESS: 'Tizimga kirish',
        LOGIN_2FA_VERIFIED: '2FA tasdiqlandi',
        '2FA_ENABLED': '2FA yoqildi',
        '2FA_DISABLED': '2FA o‘chirildi',
        PASSWORD_CHANGED: 'Parol yangilandi',
        CREATE_INTERROGATION: 'Yangi so‘roq yaratildi',
        UPDATE_INTERROGATION_STATE: 'So‘roq holati yangilandi',
        SAVE_IMMUTABLE_AUDIO: 'Asl audio saqlandi',
        AI_TRANSCRIBE_AUDIO: 'AI transkripsiya',
        EDIT_TRANSCRIPT_UTTERANCE: 'Matn tahrirlandi',
        AI_ANALYZE_INTERROGATION: 'AI tahlil o‘tkazildi',
        UPDATE_PROTOCOL: 'Bayonnoma yangilandi',
        APPROVE_PROTOCOL: 'Bayonnoma tasdiqlandi',
        EXPORT_DOCX: 'Word hujjat yuklandi',
        EXPORT_PDF: 'PDF bayonnoma yuklandi',
        ADMIN_CREATE_USER: 'Foydalanuvchi yaratildi',
        ADMIN_UPDATE_USER: 'Foydalanuvchi yangilandi',
        ADMIN_UPDATE_SETTINGS: 'Sozlamalar yangilandi',
        ADMIN_EXPORT_BACKUP: 'Zaxira nusxa olindi',
      },
      errorsTitle: 'Texnik xatolar jurnali',
      noErrors: 'Texnik xatolar qayd etilmagan.',
      systemTitle: 'Xavfsizlik va saqlash sozlamalari',
      enforce2fa: 'Barcha foydalanuvchilar uchun 2FA talab qilish',
      allowAdminCaseAccess: 'Administratorga tergov materiallarini ko‘rish ruxsatini berish',
      allowAdminCaseAccessDesc:
        'Xavfsizlik talabiga ko‘ra, administratorning tergov materiallariga kirishi maxsus ruxsat bilan cheklanadi.',
      audioEncryption: 'Audioyozuvlarni AES-256-GCM bilan shifrlab saqlash',
      retentionDays: 'Ma’lumotlarni saqlash muddati (kun)',
      saveSettingsBtn: 'Sozlamalarni saqlash',
      downloadBackupBtn: 'Tizim zaxira nusxasini yuklab olish (.json)',
    },
    statusLabels: {
      draft: 'Qoralama',
      recording: 'Yozib olinmoqda',
      paused: 'To‘xtatilgan',
      completed: 'Yakunlangan',
      approved: 'Tasdiqlangan',
    },
    locale: 'uz-Latn-UZ',
    errors: {
      setupFailed: 'Administrator hisobini yaratib bo‘lmadi.',
      loginFailed: 'Tizimga kirishda xatolik yuz berdi.',
      registerFailed: 'Yangi hisob ochishda xatolik yuz berdi.',
      verifyFailed: 'Tasdiqlash amalga oshmadi.',
      createCaseFailed: 'So‘roq ishini yaratib bo‘lmadi.',
      transcriptionFailed: 'Audioyozuvni matnga aylantirishda xatolik.',
      audioUploadFailed: 'Audio faylni yuklashda xatolik.',
      translateStatementFailed: 'Matnni tarjima qilishda xatolik.',
      saveEditFailed: 'Tahrirni saqlab bo‘lmadi.',
      analysisFailed: 'AI tahlilini bajarishda xatolik.',
      streamAudioFailed: 'Audioyozuvni ijro etib bo‘lmadi.',
      updateProtocolFailed: 'Bayonnomani yangilab bo‘lmadi.',
      docxExportFailed: 'Word (.docx) hujjatini yuklab bo‘lmadi.',
      pdfExportFailed: 'PDF hujjatini yaratib bo‘lmadi.',
      twoFaSetupFailed: '2FA sozlashda xatolik yuz berdi.',
      invalidCode: 'Tasdiqlash kodi noto‘g‘ri.',
      disableTwoFaFailed: '2FA ni o‘chirib bo‘lmadi.',
      passwordUpdateFailed: 'Parolni yangilab bo‘lmadi.',
      adminLoadFailed: 'Administrator ma’lumotlarini yuklab bo‘lmadi.',
      createUserFailed: 'Foydalanuvchi yaratib bo‘lmadi.',
      updateFailed: 'Yangilashda xatolik yuz berdi.',
      departmentUpdateFailed: 'Bo‘limni o‘zgartirib bo‘lmadi.',
      settingsUpdateFailed: 'Sozlamalarni saqlab bo‘lmadi.',
      backupFailed: 'Zaxira nusxani yuklab bo‘lmadi.',
    },
  },
  ru: {
    pageTitle: 'AI Помощник следователя',
    brandName: 'AI Следователь',
    nav: {
      dashboard: 'Главная',
      studio: 'Новый допрос',
      history: 'История допросов',
      archive: 'Аудиоархив',
      documents: 'Документы Word / PDF',
      settings: 'Настройки',
      admin: 'Администратор',
      signOut: 'Выход',
      menu: 'Меню',
    },
    topBar: {
      startInterrogation: 'Начать допрос',
      uiLanguageLabel: 'Язык интерфейса',
      offlineBadge: 'Офлайн-режим — аудио сохраняется локально',
      onlineSynced: 'Синхронизировано',
      syncPending: 'Ожидает синхронизации',
      themeLight: 'Светлая тема',
      themeDark: 'Тёмная тема',
    },
    auth: {
      tabSignIn: 'Вход',
      tabNewAccount: 'Новый аккаунт',
      tabAdmin: 'Администратор',
      setupTitle: 'Регистрация администратора системы',
      setupSubtitle:
        'При первом запуске создайте учётную запись главного администратора. Далее вы сможете создавать аккаунты для следователей.',
      loginTitle: 'Вход в систему',
      loginSubtitle: 'Войдите с помощью существующей учётной записи следователя (логин и пароль).',
      registerTitle: 'Создание нового аккаунта',
      registerSubtitle:
        'Каждый сотрудник регистрирует личный аккаунт и обязан указать уникальный пароль, отличный от паролей других сотрудников.',
      adminLoginTitle: 'Вход администратора',
      adminLoginSubtitle: 'Управление пользователями, правами доступа, журналом аудита и настройками.',
      twoFactorTitle: 'Двухфакторная аутентификация',
      twoFactorSubtitle: 'Введите 6-значный код подтверждения из приложения-аутентификатора.',
      username: 'Логин',
      password: 'Пароль',
      uniquePasswordHint: 'Минимум 8 символов. Пароль, уже занятый другим сотрудником, не допускается.',
      fullName: 'Ф.И.О.',
      fullNamePlaceholder: 'Каримов Жасур Рустамович',
      rankOrTitle: 'Должность / звание',
      rankPlaceholder: 'Начальник отдела / Администратор',
      investigatorRankPlaceholder: 'Старший следователь',
      departmentLabel: 'Отдел',
      code2fa: '6-значный код',
      claimAdminBtn: 'Создать аккаунт администратора',
      signInBtn: 'Войти',
      registerBtn: 'Создать аккаунт',
      verify2faBtn: 'Подтвердить',
      backToLogin: 'Назад',
      envOverrideNote: 'Пароль администратора задан через переменные среды сервера.',
      securityFooter: 'Аудиозаписи шифруются и защищены неизменяемой контрольной суммой SHA-256.',
    },
    dashboard: {
      heading: 'Рабочее место следователя',
      subheading: 'Аудиозапись, многоязычная транскрипция, AI-анализ и подготовка протокола допроса',
      totalCases: 'Всего допросов',
      activeOrDraft: 'В работе',
      recordedAudio: 'Сохранённые аудиозаписи',
      approvedProtocols: 'Утверждённые протоколы',
      recentCases: 'Последние допросы',
      subjectListTitle: 'Список допрошенных лиц',
      colIndex: '№',
      colFullName: 'Имя и фамилия',
      colPassportId: 'Паспорт / ID номер',
      colActions: 'Действия',
      emptyTitle: 'Допросы пока не зарегистрированы',
      emptySubtitle:
        'Создайте новый допрос и начните аудиозапись. Система выполнит транскрипцию, перевод и сформирует проект протокола.',
      openCase: 'Открыть',
      workflowTitle: 'Как работает система?',
      workflowSteps: [
        'Создайте допрос, укажите данные лица и языки перевода.',
        'Нажмите «Начать допрос» — аудиозапись начнётся автоматически.',
        'ИИ разделит реплики следователя и допрашиваемого и переведёт их.',
        'Изучите противоречия, повторы и предложенные уточняющие вопросы.',
        'Проверьте и скачайте готовый протокол в формате Word (.docx) или PDF.',
      ],
      quickActionsTitle: 'Быстрые действия',
      quickActions: {
        newTitle: '1. Начать новый допрос',
        newDesc: 'Заполните карточку и запустите аудиозапись',
        historyTitle: '2. История допросов',
        historyDesc: 'Откройте прошлые дела, стенограммы и аналитику',
        docsTitle: '3. Протоколы Word и PDF',
        docsDesc: 'Отредактируйте и скачайте официальный протокол',
      },
      dossier: {
        title: 'Полная информация о лице',
        subtitle: 'Личные, правовые сведения и данные о судимости допрашиваемого лица',
        personalSection: 'Личные данные',
        legalSection: 'Судимость и правовой статус',
        interrogationsSection: 'Допросы в системе',
        optionalProfileToggle: 'Дополнительные личные и правовые данные (необязательно)',
        fullName: 'Ф.И.О.',
        passportId: 'Паспорт / ID номер',
        proceduralRole: 'Процессуальный статус',
        phone: 'Номер телефона',
        address: 'Адрес проживания',
        birthDate: 'Дата рождения',
        citizenship: 'Гражданство',
        maritalStatus: 'Семейное положение',
        occupation: 'Место работы и должность',
        convictionCount: 'Количество судимостей',
        convictionNone: 'Не судим (0 раз)',
        convictionTimesSuffix: 'раз(а) судим',
        convictionHistory: 'Сведения о прежних судимостях',
        convictionHistoryPlaceholder: 'Например: 2021 г., ч. 2 ст. 168 УК...',
        previousOffenses: 'Предыдущие административные и иные правонарушения',
        previousOffensesPlaceholder: 'Административная ответственность или прежние дела...',
        additionalNotes: 'Дополнительные примечания',
        additionalNotesPlaceholder: 'Особые приметы, дополнительные сведения...',
        notSpecified: 'Не указано',
        editBtn: 'Редактировать данные',
        saveBtn: 'Сохранить',
        cancelBtn: 'Отмена',
        closeBtn: 'Закрыть',
        saveError: 'Не удалось сохранить данные лица.',
        caseNumber: 'Номер дела',
        date: 'Дата',
        investigator: 'Следователь',
        status: 'Статус',
        duration: 'Длительность',
        qaCount: 'Реплики',
        audioCount: 'Аудиозаписи',
        viewDetailsHint: 'Подробнее',
      },
    },
    studio: {
      newCaseTitle: 'Создание нового допроса',
      newCaseSubtitle: 'Заполните 3 простых блока, чтобы открыть студию записи',
      formSteps: {
        caseInfo: '1. Данные дела',
        subjectInfo: '2. Данные допрашиваемого лица',
        languageInfo: '3. Языки речи и перевода',
      },
      caseNumber: 'Номер уголовного дела / материала',
      caseNumberPlaceholder: 'УД-2026/0418',
      investigativeBody: 'Наименование следственного органа',
      investigativeBodyPlaceholder: 'Следственное управление УВД',
      location: 'Место проведения допроса',
      locationPlaceholder: 'Кабинет № 204',
      subjectFullName: 'Ф.И.О. допрашиваемого лица',
      subjectFullNamePlaceholder: 'Алимов Сардор Бахромович',
      subjectRole: 'Процессуальный статус',
      subjectPhone: 'Номер телефона',
      subjectPhonePlaceholder: '+998 90 123 45 67',
      subjectIdentifier: 'Паспорт / ID или дата рождения',
      subjectIdentifierPlaceholder: 'AA 1234567',
      subjectAddress: 'Адрес проживания',
      subjectAddressPlaceholder: 'г. Андижан...',
      speechLanguageMode: 'Язык речи в допросе',
      targetTranslationLanguage: 'Язык перевода (экран и протокол)',
      roles: {
        applicant: 'Заявитель',
        victim: 'Потерпевший',
        suspect: 'Подозреваемый',
        witness: 'Свидетель',
        attestant: 'Понятой',
      },
      speechModes: {
        mixed: 'Смешанная речь (Узбекский + Русский + Английский)',
        uz: 'Узбекский язык',
        ru: 'Русский язык',
        en: 'Английский язык',
      },
      shortLangs: {
        mixed: 'Смешанный',
        uz: 'Узбекский',
        ru: 'Русский',
        en: 'Английский',
      },
      createAndOpenBtn: 'Создать допрос и открыть студию',
      startRecordingBtn: 'Начать допрос',
      pauseRecordingBtn: 'Пауза',
      resumeRecordingBtn: 'Продолжить',
      endRecordingBtn: 'Завершить допрос',
      uploadAudioBtn: 'Загрузить аудиофайл',
      runAnalysisBtn: 'Запустить AI-анализ',
      openDocumentBtn: 'Протокол (Word / PDF)',
      micStatusReady: 'Микрофон готов',
      micStatusRecording: 'Идёт запись',
      micStatusPaused: 'Запись на паузе',
      micStatusError: 'Ошибка микрофона',
      lowQualityWarning: 'Внимание: низкий уровень звука или высокий шум.',
      interruptionWarning: 'Предупреждение: зафиксирован сбой записи или сети.',
      offlineCachedNotice: 'Сеть недоступна. Аудио сохранено на устройстве и будет синхронизировано автоматически.',
      pausedByInvestigator: 'Запись приостановлена следователем',
      interruptionTypes: {
        mic_disconnect: 'Отключение микрофона',
        network_drop: 'Потеря сети',
        low_quality: 'Снижение качества звука',
        call_or_os_interrupt: 'Системное прерывание',
        manual_pause: 'Пауза',
      },
      speakerLabel: 'Активный участник',
      speakerInvestigator: 'Следователь',
      speakerSubject: 'Допрашиваемое лицо',
      manualEntryPlaceholder: 'Добавить реплику или показание (переводится автоматически)...',
      sendStatementBtn: 'Добавить и перевести',
      transcribingStatus: 'Выполняется транскрипция и перевод аудио...',
      analyzingStatus: 'Искусственный интеллект анализирует стенограмму...',
      liveAdviceTitle: 'AI-советник в реальном времени',
      liveAdviceAskLabel: 'Попробуйте спросить так:',
      liveAdviceUpdating: 'Анализ вопросов и ответов...',
      liveAdviceEmpty:
        'Во время записи голоса ИИ автоматически анализирует диалог и подсказывает следующие вопросы.',
      convertPdfBtn: 'Преобразовать в PDF',
      convertingPdf: 'Создание PDF...',
      tabs: {
        transcript: 'Транскрипция и перевод',
        analysis: 'AI-анализ и вопросы',
        audio: 'Оригинал аудио и сбои',
      },
      transcriptTitle: 'Стенограмма вопросов и ответов',
      transcriptEmpty: 'Начните запись или загрузите аудиофайл. Все реплики с отметками времени и переводом появятся здесь.',
      emptyGuideSteps: [
        'Нажмите красную кнопку «Начать допрос» сверху (или загрузите готовое аудио).',
        'Речь автоматически преобразуется в текст и переводится в реальном времени.',
        'После завершения используйте «Запустить AI-анализ» и «Протокол (Word / PDF)».',
      ],
      originalLabel: 'Оригинал',
      translationLabel: 'Перевод',
      unclearBadge: 'Неразборчивый фрагмент',
      editedBadge: 'Отредактировано',
      editBtn: 'Редактировать',
      saveEditBtn: 'Сохранить',
      cancelBtn: 'Отмена',
      editReasonPlaceholder: 'Причина исправления (необязательно)',
      revisionHistory: 'История правок',
      playFromHere: 'Слушать с этого места',
      audioPlayerTitle: 'Сверка с оригинальной неизменяемой аудиозаписью',
      audioTakeLabel: 'Аудиозапись',
      immutableNotice: 'Оригинальная аудиозапись хранится в неизменяемом зашифрованном виде. Правки текста не затрагивают аудиофайл.',
      interruptionsLogTitle: 'Журнал прерываний и качества аудиозаписи',
      noInterruptions: 'Технических прерываний не зафиксировано.',
      analysisTitle: 'Результаты AI-анализа',
      analysisDisclaimer:
        'Важное примечание: система не определяет ложь по голосу, волнению или паузам. ИИ выявляет только фактические противоречия, повторы и неясности для проверки следователем. Окончательная оценка остаётся за следователем.',
      analysisEmpty: 'Для запуска анализа необходимо наличие хотя бы нескольких реплик.',
      contradictionsTitle: 'Выявленные противоречия в ответах',
      noContradictions: 'Противоречий не выявлено.',
      repetitionsTitle: 'Повторяющиеся утверждения',
      noRepetitions: 'Повторяющихся утверждений не выявлено.',
      recommendedQuestionsTitle: 'Рекомендуемые уточняющие вопросы',
      copyQuestion: 'Копировать',
      copied: 'Скопировано',
      timelineTitle: 'Хронология событий',
      entitiesTitle: 'Выделенные ключевые сведения',
      entityGroups: {
        persons: 'Имена и фамилии',
        datesTimes: 'Даты и время',
        addresses: 'Адреса',
        relationships: 'Связи между лицами',
        incidentDetails: 'Детали происшествия',
        repeatedFacts: 'Повторяющиеся факты',
        needsClarification: 'Требует уточнения',
      },
    },
    history: {
      heading: 'История допросов',
      searchPlaceholder: 'Поиск по номеру дела, Ф.И.О. или месту...',
      filterAll: 'Все',
      filterRecording: 'В процессе',
      filterCompleted: 'Завершённые',
      filterApproved: 'Утверждённые',
      colCase: 'Номер дела',
      colSubject: 'Допрашиваемое лицо',
      colDate: 'Дата',
      colDuration: 'Длительность',
      colLanguages: 'Речь / Перевод',
      colStatus: 'Статус',
      colActions: 'Действия',
      openStudio: 'Студия',
      openProtocol: 'Протокол',
      noResults: 'Допросы не найдены.',
    },
    archive: {
      heading: 'Аудиоархив',
      subheading: 'Все оригинальные аудиозаписи зашифрованы и защищены контрольной суммой SHA-256',
      colFile: 'Файл',
      colCase: 'Уголовное дело',
      colDuration: 'Длительность',
      colSize: 'Размер',
      colHash: 'SHA-256 хэш',
      colSecurity: 'Защита',
      colActions: 'Воспроизведение',
      encryptedLabel: 'AES-256 Зашифровано',
      immutableLabel: 'Неизменяемый оригинал',
      listenBtn: 'Слушать',
      empty: 'Сохранённых аудиозаписей пока нет.',
    },
    documents: {
      heading: 'Документы Word и PDF',
      subheading: 'Редактирование, печать и выгрузка проектов процессуальных протоколов',
      selectCase: 'Выберите допрос',
      downloadDocx: 'Скачать Word (.docx)',
      downloadPdf: 'Скачать PDF (.pdf)',
      downloadingPdf: 'Подготовка PDF...',
      printPdf: 'Печать',
      saveDraftBtn: 'Сохранить изменения',
      approveBtn: 'Утвердить протокол',
      reopenDraftBtn: 'Вернуть в проект',
      draftLabel: 'ПРОЕКТ',
      approvedLabel: 'УТВЕРЖДЕНО',
      draftNotice:
        'Данный документ является предварительным проектом. Следователь обязан проверить его и оформить в соответствии с процессуальными нормами.',
      templateHeader: 'ПРОТОКОЛ ДОПРОСА',
      fields: {
        investigativeBody: 'Следственный орган',
        caseNumber: 'Номер уголовного дела / материала',
        interrogationDate: 'Дата допроса',
        startTime: 'Время начала',
        endTime: 'Время окончания',
        location: 'Место проведения',
        investigatorInfo: 'Данные следователя',
        subjectInfo: 'Данные допрашиваемого',
        proceduralNotes: 'Процессуальные отметки',
        editNote: 'Комментарий к правке',
      },
      qaSectionTitle: 'Вопросы, оригинальные ответы и переводы',
      audioLinkLabel: 'Связанная аудиозапись',
      revisionsTitle: 'История изменений документа',
      noRevisions: 'Изменения ещё не вносились.',
      versionPrefix: 'Версия',
      empty: 'Создайте допрос для формирования проекта протокола.',
    },
    settings: {
      heading: 'Настройки пользователя',
      profileTitle: 'Данные учётной записи',
      twoFactorTitle: 'Двухфакторная аутентификация (2FA)',
      twoFactorDesc: 'Защитите учётную запись одноразовым 6-значным кодом TOTP.',
      enable2faBtn: 'Включить 2FA',
      disable2faBtn: 'Отключить 2FA',
      setup2faStep: 'Добавьте секретный ключ в приложение-аутентификатор и подтвердите 6-значным кодом:',
      totpSecretLabel: 'Секретный ключ TOTP',
      totpPreviewLabel: 'Текущий код подтверждения',
      confirmCodePlaceholder: '6-значный код',
      confirm2faBtn: 'Активировать 2FA',
      passwordTitle: 'Смена пароля',
      currentPassword: 'Текущий пароль',
      newPassword: 'Новый пароль (мин. 8 символов)',
      updatePasswordBtn: 'Обновить пароль',
      passwordUpdated: 'Пароль успешно обновлён.',
    },
    admin: {
      heading: 'Панель администратора',
      subheading: 'Управление пользователями, отделами, правами доступа, журналом аудита и резервными копиями',
      tabs: {
        users: 'Пользователи',
        audit: 'Журнал действий',
        errors: 'Технические ошибки',
        system: 'Система и резервы',
      },
      createUserTitle: 'Создать пользователя',
      roleLabel: 'Роль',
      roleInvestigator: 'Следователь',
      roleAdmin: 'Администратор',
      departmentLabel: 'Отдел',
      permCreate: 'Создание допросов',
      permExport: 'Экспорт документов',
      permDeptAll: 'Доступ ко всем делам отдела',
      createUserBtn: 'Создать аккаунт',
      blockBtn: 'Заблокировать',
      unblockBtn: 'Разблокировать',
      blockedStatus: 'Заблокирован',
      activeStatus: 'Активен',
      auditTitle: 'Журнал аудита действий пользователей',
      auditDetailCol: 'Подробности',
      auditActions: {
        ADMIN_BOOTSTRAP: 'Создан администратор',
        USER_REGISTER: 'Регистрация сотрудника',
        LOGIN_SUCCESS: 'Вход в систему',
        LOGIN_2FA_VERIFIED: '2FA подтверждена',
        '2FA_ENABLED': '2FA включена',
        '2FA_DISABLED': '2FA отключена',
        PASSWORD_CHANGED: 'Пароль изменён',
        CREATE_INTERROGATION: 'Создан допрос',
        UPDATE_INTERROGATION_STATE: 'Статус допроса обновлён',
        SAVE_IMMUTABLE_AUDIO: 'Оригинал аудио сохранён',
        AI_TRANSCRIBE_AUDIO: 'ИИ-транскрипция',
        EDIT_TRANSCRIPT_UTTERANCE: 'Текст отредактирован',
        AI_ANALYZE_INTERROGATION: 'Выполнен ИИ-анализ',
        UPDATE_PROTOCOL: 'Протокол обновлён',
        APPROVE_PROTOCOL: 'Протокол утверждён',
        EXPORT_DOCX: 'Экспорт Word (.docx)',
        EXPORT_PDF: 'Экспорт PDF',
        ADMIN_CREATE_USER: 'Создан пользователь',
        ADMIN_UPDATE_USER: 'Пользователь обновлён',
        ADMIN_UPDATE_SETTINGS: 'Настройки обновлены',
        ADMIN_EXPORT_BACKUP: 'Скачана резервная копия',
      },
      errorsTitle: 'Журнал технических ошибок',
      noErrors: 'Технические ошибки не зарегистрированы.',
      systemTitle: 'Настройки безопасности и хранения',
      enforce2fa: 'Обязательная 2FA для всех пользователей',
      allowAdminCaseAccess: 'Разрешить администратору доступ к материалам допросов',
      allowAdminCaseAccessDesc:
        'В целях конфиденциальности доступ администратора к следственным материалам ограничен отдельным разрешением.',
      audioEncryption: 'Шифровать аудиозаписи алгоритмом AES-256-GCM',
      retentionDays: 'Срок хранения материалов (дней)',
      saveSettingsBtn: 'Сохранить настройки',
      downloadBackupBtn: 'Скачать резервную копию системы (.json)',
    },
    statusLabels: {
      draft: 'Черновик',
      recording: 'Идёт запись',
      paused: 'Пауза',
      completed: 'Завершён',
      approved: 'Утверждён',
    },
    locale: 'ru-RU',
    errors: {
      setupFailed: 'Не удалось создать учётную запись администратора.',
      loginFailed: 'Ошибка входа в систему.',
      registerFailed: 'Не удалось создать новый аккаунт.',
      verifyFailed: 'Ошибка подтверждения.',
      createCaseFailed: 'Не удалось создать дело допроса.',
      transcriptionFailed: 'Ошибка транскрипции аудио.',
      audioUploadFailed: 'Не удалось загрузить аудиофайл.',
      translateStatementFailed: 'Не удалось перевести реплику.',
      saveEditFailed: 'Не удалось сохранить правку.',
      analysisFailed: 'Ошибка выполнения AI-анализа.',
      streamAudioFailed: 'Не удалось воспроизвести аудиозапись.',
      updateProtocolFailed: 'Не удалось обновить протокол.',
      docxExportFailed: 'Не удалось выгрузить документ Word (.docx).',
      pdfExportFailed: 'Не удалось сформировать PDF-документ.',
      twoFaSetupFailed: 'Ошибка настройки 2FA.',
      invalidCode: 'Неверный код подтверждения.',
      disableTwoFaFailed: 'Не удалось отключить 2FA.',
      passwordUpdateFailed: 'Не удалось обновить пароль.',
      adminLoadFailed: 'Не удалось загрузить данные панели администратора.',
      createUserFailed: 'Не удалось создать пользователя.',
      updateFailed: 'Ошибка обновления.',
      departmentUpdateFailed: 'Не удалось изменить отдел.',
      settingsUpdateFailed: 'Не удалось сохранить настройки.',
      backupFailed: 'Не удалось скачать резервную копию.',
    },
  },
  en: {
    pageTitle: 'AI Investigator Assistant',
    brandName: 'AI Investigator',
    nav: {
      dashboard: 'Dashboard',
      studio: 'New Interrogation',
      history: 'Case History',
      archive: 'Audio Archive',
      documents: 'Word & PDF Protocols',
      settings: 'Settings',
      admin: 'Admin Panel',
      signOut: 'Sign Out',
      menu: 'Menu',
    },
    topBar: {
      startInterrogation: 'Start Interrogation',
      uiLanguageLabel: 'Interface Language',
      offlineBadge: 'Offline — audio buffered locally',
      onlineSynced: 'Synced',
      syncPending: 'Sync Pending',
      themeLight: 'Light',
      themeDark: 'Dark',
    },
    auth: {
      tabSignIn: 'Sign In',
      tabNewAccount: 'New Account',
      tabAdmin: 'Administrator',
      setupTitle: 'Claim System Administrator Account',
      setupSubtitle:
        'Create the primary administrator account for first-time setup. You can provision individual investigator accounts afterwards.',
      loginTitle: 'Sign In',
      loginSubtitle: 'Sign in with your existing investigator username and personal password.',
      registerTitle: 'Create New Employee Account',
      registerSubtitle:
        'Every employee creates a personal account with a unique password not used by any other staff member.',
      adminLoginTitle: 'Administrator Sign In',
      adminLoginSubtitle: 'Access user administration, permissions, audit trail, and security policies.',
      twoFactorTitle: 'Two-Factor Verification',
      twoFactorSubtitle: 'Enter the 6-digit verification code from your authenticator app.',
      username: 'Username',
      password: 'Password',
      uniquePasswordHint: 'Minimum 8 characters. Passwords already used by another employee are rejected.',
      fullName: 'Full Name',
      fullNamePlaceholder: 'Karimov Jasur Rustamovich',
      rankOrTitle: 'Rank / Title',
      rankPlaceholder: 'Department Head / System Administrator',
      investigatorRankPlaceholder: 'Senior Investigator',
      departmentLabel: 'Department',
      code2fa: '6-digit code',
      claimAdminBtn: 'Create Administrator Account',
      signInBtn: 'Sign In',
      registerBtn: 'Create Account',
      verify2faBtn: 'Verify Code',
      backToLogin: 'Back to Sign In',
      envOverrideNote: 'Administrator passcode is managed via server environment configuration.',
      securityFooter: 'Original audio recordings are encrypted at rest and verified with immutable SHA-256 checksums.',
    },
    dashboard: {
      heading: 'Investigator Workspace',
      subheading: 'Audio recording, multilingual transcription, AI analysis, and procedural protocol drafting',
      totalCases: 'Total Interrogations',
      activeOrDraft: 'In Progress',
      recordedAudio: 'Saved Audio Recordings',
      approvedProtocols: 'Approved Protocols',
      recentCases: 'Recent Interrogations',
      subjectListTitle: 'Questioned Persons List',
      colIndex: 'No.',
      colFullName: 'Full Name',
      colPassportId: 'Passport / ID Number',
      colActions: 'Actions',
      emptyTitle: 'No interrogation records yet',
      emptySubtitle:
        'Create a new interrogation to begin recording. The system transcribes speech, translates mixed languages, and drafts the protocol.',
      openCase: 'Open',
      workflowTitle: 'How It Works',
      workflowSteps: [
        'Create a new interrogation with subject details and languages.',
        'Click "Start Interrogation" to record encrypted audio automatically.',
        'AI separates investigator and subject turns with live translation.',
        'Review contradictions, repetitions, and suggested follow-up questions.',
        'Review and download the official Word (.docx) or PDF protocol.',
      ],
      quickActionsTitle: 'Quick Actions',
      quickActions: {
        newTitle: '1. Start New Interrogation',
        newDesc: 'Enter subject details and begin recording audio',
        historyTitle: '2. Case History',
        historyDesc: 'Open past cases, transcripts, and AI analyses',
        docsTitle: '3. Word & PDF Protocols',
        docsDesc: 'Edit, print, or export the formal protocol draft',
      },
      dossier: {
        title: 'Full Person Dossier',
        subtitle: 'Personal background, prior convictions, and legal records for this person',
        personalSection: 'Personal Details',
        legalSection: 'Criminal Record & Legal Status',
        interrogationsSection: 'Interrogations in System',
        optionalProfileToggle: 'Additional Personal & Conviction Details (Optional)',
        fullName: 'Full Name',
        passportId: 'Passport / ID Number',
        proceduralRole: 'Procedural Role',
        phone: 'Phone Number',
        address: 'Residential Address',
        birthDate: 'Date of Birth',
        citizenship: 'Citizenship',
        maritalStatus: 'Marital Status',
        occupation: 'Occupation / Workplace',
        convictionCount: 'Prior Convictions Count',
        convictionNone: 'No prior convictions (0)',
        convictionTimesSuffix: 'prior conviction(s)',
        convictionHistory: 'Prior Conviction Details',
        convictionHistoryPlaceholder: 'e.g., 2021 Criminal Code Art. 168...',
        previousOffenses: 'Prior Administrative / Other Offenses',
        previousOffensesPlaceholder: 'Administrative violations or previous proceedings...',
        additionalNotes: 'Additional Notes',
        additionalNotesPlaceholder: 'Distinguishing notes or supplementary details...',
        notSpecified: 'Not specified',
        editBtn: 'Edit Details',
        saveBtn: 'Save',
        cancelBtn: 'Cancel',
        closeBtn: 'Close',
        saveError: 'Failed to save person details.',
        caseNumber: 'Case Number',
        date: 'Date',
        investigator: 'Investigator',
        status: 'Status',
        duration: 'Duration',
        qaCount: 'Statements',
        audioCount: 'Audio Files',
        viewDetailsHint: 'View dossier',
      },
    },
    studio: {
      newCaseTitle: 'Create New Interrogation',
      newCaseSubtitle: 'Complete the 3 sections below to open the recording studio',
      formSteps: {
        caseInfo: '1. Case Details',
        subjectInfo: '2. Questioned Person Details',
        languageInfo: '3. Speech & Translation Languages',
      },
      caseNumber: 'Criminal Case / Material Number',
      caseNumberPlaceholder: 'CC-2026/0418',
      investigativeBody: 'Investigative Body',
      investigativeBodyPlaceholder: 'Regional Investigation Directorate',
      location: 'Interrogation Location',
      locationPlaceholder: 'Room 204',
      subjectFullName: 'Questioned Person Full Name',
      subjectFullNamePlaceholder: 'Alimov Sardor Bahromovich',
      subjectRole: 'Procedural Role',
      subjectPhone: 'Phone Number',
      subjectPhonePlaceholder: '+998 90 123 45 67',
      subjectIdentifier: 'ID / Passport or Date of Birth',
      subjectIdentifierPlaceholder: 'AA 1234567',
      subjectAddress: 'Residential Address',
      subjectAddressPlaceholder: 'Residential address...',
      speechLanguageMode: 'Spoken Speech Language',
      targetTranslationLanguage: 'Target Translation Language',
      roles: {
        applicant: 'Applicant',
        victim: 'Victim',
        suspect: 'Suspect',
        witness: 'Witness',
        attestant: 'Attesting Witness',
      },
      speechModes: {
        mixed: 'Mixed Languages (Uzbek + Russian + English)',
        uz: 'Uzbek',
        ru: 'Russian',
        en: 'English',
      },
      shortLangs: {
        mixed: 'Mixed',
        uz: 'Uzbek',
        ru: 'Russian',
        en: 'English',
      },
      createAndOpenBtn: 'Create Case & Open Studio',
      startRecordingBtn: 'Start Interrogation',
      pauseRecordingBtn: 'Pause',
      resumeRecordingBtn: 'Resume',
      endRecordingBtn: 'End Interrogation',
      uploadAudioBtn: 'Upload Audio File',
      runAnalysisBtn: 'Run AI Analysis',
      openDocumentBtn: 'Protocol (Word / PDF)',
      micStatusReady: 'Microphone Ready',
      micStatusRecording: 'Recording Active',
      micStatusPaused: 'Paused',
      micStatusError: 'Microphone Unavailable',
      lowQualityWarning: 'Warning: Low microphone input level or background noise detected.',
      interruptionWarning: 'Alert: Audio stream or network interruption recorded.',
      offlineCachedNotice: 'Connection lost. Audio cached locally and will sync automatically when online.',
      pausedByInvestigator: 'Recording paused by investigator',
      interruptionTypes: {
        mic_disconnect: 'Microphone disconnect',
        network_drop: 'Network interruption',
        low_quality: 'Low audio quality',
        call_or_os_interrupt: 'System interruption',
        manual_pause: 'Paused',
      },
      speakerLabel: 'Active Speaker',
      speakerInvestigator: 'Investigator',
      speakerSubject: 'Questioned Person',
      manualEntryPlaceholder: 'Enter statement or note manually (auto-translated)...',
      sendStatementBtn: 'Add & Translate',
      transcribingStatus: 'Transcribing audio and translating segments...',
      analyzingStatus: 'Running AI contradiction & timeline analysis...',
      liveAdviceTitle: 'Live AI Advisor',
      liveAdviceAskLabel: 'Try asking this:',
      liveAdviceUpdating: 'Analyzing Q&A...',
      liveAdviceEmpty:
        'As audio is recorded, AI analyzes the Q&A automatically and suggests follow-up questions here.',
      convertPdfBtn: 'Convert to PDF',
      convertingPdf: 'Generating PDF...',
      tabs: {
        transcript: 'Transcript & Translation',
        analysis: 'AI Analysis & Questions',
        audio: 'Original Audio & Logs',
      },
      transcriptTitle: 'Verbatim Q&A Record',
      transcriptEmpty: 'Start recording or upload an audio file. Time-stamped segments with original and translated text appear here.',
      emptyGuideSteps: [
        'Press the red "Start Interrogation" button above (or upload an audio file).',
        'Spoken questions and answers appear automatically with instant translation.',
        'Run "AI Analysis" and open "Protocol (Word / PDF)" when finished.',
      ],
      originalLabel: 'Original',
      translationLabel: 'Translation',
      unclearBadge: 'Unclear audio marked',
      editedBadge: 'Edited',
      editBtn: 'Edit',
      saveEditBtn: 'Save',
      cancelBtn: 'Cancel',
      editReasonPlaceholder: 'Reason for correction (optional)',
      revisionHistory: 'Revision History',
      playFromHere: 'Play from timestamp',
      audioPlayerTitle: 'Synchronized Original Audio Verification',
      audioTakeLabel: 'Audio',
      immutableNotice: 'The original audio recording is preserved immutably and encrypted. Transcript edits never modify the original audio.',
      interruptionsLogTitle: 'Audio Interruptions & Quality Alerts',
      noInterruptions: 'No technical interruptions recorded.',
      analysisTitle: 'AI Analytical Summary',
      analysisDisclaimer:
        'Procedural Notice: AI does not detect deception from voice tone, stress, or pauses. It highlights factual repetitions, contradictions, and ambiguities for investigator verification. Final assessment remains strictly with the investigator.',
      analysisEmpty: 'Record or add statements before running AI analysis.',
      contradictionsTitle: 'Detected Contradictions',
      noContradictions: 'No contradictions detected.',
      repetitionsTitle: 'Repeated Statements',
      noRepetitions: 'No semantic repetitions detected.',
      recommendedQuestionsTitle: 'Recommended Clarifying Questions',
      copyQuestion: 'Copy',
      copied: 'Copied',
      timelineTitle: 'Chronological Event Timeline',
      entitiesTitle: 'Extracted Key Information',
      entityGroups: {
        persons: 'Names & Persons',
        datesTimes: 'Dates & Times',
        addresses: 'Addresses',
        relationships: 'Relationships',
        incidentDetails: 'Incident Details',
        repeatedFacts: 'Repeated Facts',
        needsClarification: 'Requires Clarification',
      },
    },
    history: {
      heading: 'Interrogation History',
      searchPlaceholder: 'Search by case number, subject name, or location...',
      filterAll: 'All',
      filterRecording: 'In Progress',
      filterCompleted: 'Completed',
      filterApproved: 'Approved',
      colCase: 'Case No.',
      colSubject: 'Subject',
      colDate: 'Date',
      colDuration: 'Duration',
      colLanguages: 'Speech / Target',
      colStatus: 'Status',
      colActions: 'Actions',
      openStudio: 'Studio',
      openProtocol: 'Protocol',
      noResults: 'No interrogations match your filter.',
    },
    archive: {
      heading: 'Immutable Audio Archive',
      subheading: 'All original interrogation audio files encrypted at rest with SHA-256 integrity hashes',
      colFile: 'Audio File',
      colCase: 'Case No.',
      colDuration: 'Duration',
      colSize: 'Size',
      colHash: 'SHA-256 Checksum',
      colSecurity: 'Protection',
      colActions: 'Playback',
      encryptedLabel: 'AES-256 Encrypted',
      immutableLabel: 'Immutable Original',
      listenBtn: 'Listen',
      empty: 'No archived audio recordings yet.',
    },
    documents: {
      heading: 'Word & PDF Protocols',
      subheading: 'Edit, verify, print to PDF, and download official Microsoft Word (.docx) protocol drafts',
      selectCase: 'Select Interrogation',
      downloadDocx: 'Download Word (.docx)',
      downloadPdf: 'Download PDF (.pdf)',
      downloadingPdf: 'Generating PDF...',
      printPdf: 'Print',
      saveDraftBtn: 'Save Changes',
      approveBtn: 'Approve Protocol',
      reopenDraftBtn: 'Return to Draft',
      draftLabel: 'DRAFT',
      approvedLabel: 'APPROVED',
      draftNotice:
        'This document is a preliminary draft. The investigator must review and formalize it in accordance with procedural requirements.',
      templateHeader: 'INTERROGATION PROTOCOL',
      fields: {
        investigativeBody: 'Investigative Body',
        caseNumber: 'Criminal Case / Material No.',
        interrogationDate: 'Interrogation Date',
        startTime: 'Start Time',
        endTime: 'End Time',
        location: 'Location',
        investigatorInfo: 'Investigator Details',
        subjectInfo: 'Questioned Person Details',
        proceduralNotes: 'Procedural Notes',
        editNote: 'Revision note',
      },
      qaSectionTitle: 'Questions, Original Answers & Translations',
      audioLinkLabel: 'Linked Original Audio',
      revisionsTitle: 'Document Revision History',
      noRevisions: 'No document revisions recorded yet.',
      versionPrefix: 'Version',
      empty: 'Create an interrogation first to generate a protocol draft.',
    },
    settings: {
      heading: 'User Settings',
      profileTitle: 'Account Profile',
      twoFactorTitle: 'Two-Factor Authentication (2FA)',
      twoFactorDesc: 'Protect your investigator account with a 6-digit TOTP authenticator code.',
      enable2faBtn: 'Enable 2FA',
      disable2faBtn: 'Disable 2FA',
      setup2faStep: 'Add this secret key to your authenticator app and confirm with a 6-digit code:',
      totpSecretLabel: 'TOTP Secret Key',
      totpPreviewLabel: 'Current Code Preview',
      confirmCodePlaceholder: '6-digit code',
      confirm2faBtn: 'Activate 2FA',
      passwordTitle: 'Change Password',
      currentPassword: 'Current Password',
      newPassword: 'New Password (min 8 chars)',
      updatePasswordBtn: 'Update Password',
      passwordUpdated: 'Password updated successfully.',
    },
    admin: {
      heading: 'Administrator Panel',
      subheading: 'Manage investigators, departments, permissions, audit trails, technical logs, and system backups',
      tabs: {
        users: 'Users & Roles',
        audit: 'Audit Log',
        errors: 'Technical Errors',
        system: 'System & Backup',
      },
      createUserTitle: 'Create User Account',
      roleLabel: 'Role',
      roleInvestigator: 'Investigator',
      roleAdmin: 'Administrator',
      departmentLabel: 'Department',
      permCreate: 'Create Interrogations',
      permExport: 'Export Documents',
      permDeptAll: 'View All Department Cases',
      createUserBtn: 'Create User',
      blockBtn: 'Block',
      unblockBtn: 'Unblock',
      blockedStatus: 'Blocked',
      activeStatus: 'Active',
      auditTitle: 'User Activity Audit Trail',
      auditDetailCol: 'Detail',
      auditActions: {
        ADMIN_BOOTSTRAP: 'Admin Bootstrapped',
        USER_REGISTER: 'Employee Registered',
        LOGIN_SUCCESS: 'Signed In',
        LOGIN_2FA_VERIFIED: '2FA Verified',
        '2FA_ENABLED': '2FA Enabled',
        '2FA_DISABLED': '2FA Disabled',
        PASSWORD_CHANGED: 'Password Changed',
        CREATE_INTERROGATION: 'Created Interrogation',
        UPDATE_INTERROGATION_STATE: 'Updated Status',
        SAVE_IMMUTABLE_AUDIO: 'Saved Immutable Audio',
        AI_TRANSCRIBE_AUDIO: 'AI Transcription',
        EDIT_TRANSCRIPT_UTTERANCE: 'Edited Transcript',
        AI_ANALYZE_INTERROGATION: 'AI Analysis',
        UPDATE_PROTOCOL: 'Updated Protocol',
        APPROVE_PROTOCOL: 'Approved Protocol',
        EXPORT_DOCX: 'Exported DOCX',
        EXPORT_PDF: 'Exported PDF',
        ADMIN_CREATE_USER: 'Created User',
        ADMIN_UPDATE_USER: 'Updated User',
        ADMIN_UPDATE_SETTINGS: 'Updated Settings',
        ADMIN_EXPORT_BACKUP: 'Exported Backup',
      },
      errorsTitle: 'Technical Error Log',
      noErrors: 'No technical errors recorded.',
      systemTitle: 'Security & Storage Policies',
      enforce2fa: 'Enforce 2FA for all users',
      allowAdminCaseAccess: 'Allow administrator access to case materials',
      allowAdminCaseAccessDesc:
        'Per confidentiality policy, administrator access to investigative transcripts and audio requires explicit authorization.',
      audioEncryption: 'Encrypt stored audio files with AES-256-GCM',
      retentionDays: 'Data retention period (days)',
      saveSettingsBtn: 'Save System Settings',
      downloadBackupBtn: 'Download System Backup (.json)',
    },
    statusLabels: {
      draft: 'Draft',
      recording: 'Recording',
      paused: 'Paused',
      completed: 'Completed',
      approved: 'Approved',
    },
    locale: 'en-US',
    errors: {
      setupFailed: 'Setup failed.',
      loginFailed: 'Sign-in failed.',
      registerFailed: 'Account registration failed.',
      verifyFailed: 'Verification failed.',
      createCaseFailed: 'Failed to create case.',
      transcriptionFailed: 'Transcription error.',
      audioUploadFailed: 'Audio upload failed.',
      translateStatementFailed: 'Failed to translate statement.',
      saveEditFailed: 'Save edit failed.',
      analysisFailed: 'AI analysis failed.',
      streamAudioFailed: 'Unable to stream audio.',
      updateProtocolFailed: 'Failed to update protocol.',
      docxExportFailed: 'DOCX export failed.',
      pdfExportFailed: 'PDF export failed.',
      twoFaSetupFailed: '2FA setup failed.',
      invalidCode: 'Invalid code.',
      disableTwoFaFailed: 'Cannot disable 2FA.',
      passwordUpdateFailed: 'Password update failed.',
      adminLoadFailed: 'Failed to load admin overview.',
      createUserFailed: 'Failed to create user.',
      updateFailed: 'Update failed.',
      departmentUpdateFailed: 'Department update failed.',
      settingsUpdateFailed: 'Settings update failed.',
      backupFailed: 'Backup download failed.',
    },
  },
};

export function localizeAuditDetail(detail: string, lang: UiLanguage): string {
  if (!detail) return detail;

  const exactMap: Record<string, Record<UiLanguage, string>> = {
    'Initial administrator account claimed.': {
      uz: 'Dastlabki administrator hisobi yaratildi.',
      ru: 'Создана первичная учётная запись администратора.',
      en: 'Initial administrator account claimed.',
    },
    'User signed in with password.': {
      uz: 'Foydalanuvchi parol orqali tizimga kirdi.',
      ru: 'Пользователь вошёл по паролю.',
      en: 'User signed in with password.',
    },
    'Two-factor authentication verified.': {
      uz: 'Ikki bosqichli autentifikatsiya tasdiqlandi.',
      ru: 'Двухфакторная аутентификация подтверждена.',
      en: 'Two-factor authentication verified.',
    },
    'User disabled 2FA.': {
      uz: 'Foydalanuvchi 2FA ni o‘chirdi.',
      ru: 'Пользователь отключил 2FA.',
      en: 'User disabled 2FA.',
    },
    'User enabled TOTP two-factor authentication.': {
      uz: 'Foydalanuvchi TOTP ikki bosqichli himoyani yoqdi.',
      ru: 'Пользователь включил двухфакторную аутентификацию TOTP.',
      en: 'User enabled TOTP two-factor authentication.',
    },
    'User changed account password.': {
      uz: 'Foydalanuvchi hisob parolini o‘zgartirdi.',
      ru: 'Пользователь изменил пароль учётной записи.',
      en: 'User changed account password.',
    },
    'Updated system security & retention settings': {
      uz: 'Tizim xavfsizlik va saqlash sozlamalari yangilandi.',
      ru: 'Обновлены настройки безопасности и хранения системы.',
      en: 'Updated system security & retention settings.',
    },
    'Exported system backup archive': {
      uz: 'Tizim zaxira nusxasi eksport qilindi.',
      ru: 'Экспортирована резервная копия системы.',
      en: 'Exported system backup archive.',
    },
  };

  if (exactMap[detail]) {
    return exactMap[detail][lang];
  }

  let m = detail.match(/^Created interrogation case (.+)$/);
  if (m) {
    if (lang === 'uz') return `Yangi so‘roq ishi yaratildi: ${m[1]}`;
    if (lang === 'ru') return `Создано дело допроса: ${m[1]}`;
    return detail;
  }

  m = detail.match(/^Updated status to (\w+), duration (\d+)s$/);
  if (m) {
    const statusText = TRANSLATIONS[lang].statusLabels[m[1] as keyof TranslationDict['statusLabels']] ?? m[1];
    if (lang === 'uz') return `Holat yangilandi: ${statusText}, davomiylik: ${m[2]} soniya`;
    if (lang === 'ru') return `Статус обновлён: ${statusText}, длительность: ${m[2]} с`;
    return detail;
  }

  m = detail.match(/^Saved immutable audio \((\d+) bytes, SHA-256 ([a-f0-9]+)\)$/);
  if (m) {
    if (lang === 'uz') return `Asl audio saqlandi (${m[1]} bayt, SHA-256: ${m[2]})`;
    if (lang === 'ru') return `Оригинал аудио сохранён (${m[1]} байт, SHA-256: ${m[2]})`;
    return detail;
  }

  m = detail.match(/^Transcribed (\d+) utterances \(target: (\w+)\)$/);
  if (m) {
    const targetName = TRANSLATIONS[lang].studio.shortLangs[m[2] as UiLanguage] ?? m[2];
    if (lang === 'uz') return `${m[1]} ta gap matnga aylantirildi (tarjima: ${targetName})`;
    if (lang === 'ru') return `Транскрибировано реплик: ${m[1]} (перевод: ${targetName})`;
    return detail;
  }

  m = detail.match(/^Edited transcript segment (.+) in case (.+)$/);
  if (m) {
    if (lang === 'uz') return `${m[2]} ishidagi ${m[1]} vaqtli matn tahrirlandi`;
    if (lang === 'ru') return `Отредактирован фрагмент ${m[1]} по делу ${m[2]}`;
    return detail;
  }

  m = detail.match(/^AI analysis completed \((\d+) contradictions, (\d+) repetitions\)$/);
  if (m) {
    if (lang === 'uz') return `AI tahlil yakunlandi (${m[1]} ta qarama-qarshilik, ${m[2]} ta takror)`;
    if (lang === 'ru') return `AI-анализ завершён (${m[1]} противоречий, ${m[2]} повторов)`;
    return detail;
  }

  m = detail.match(/^Protocol v(\d+) updated \((\w+)\)$/);
  if (m) {
    const st = m[2] === 'approved' ? TRANSLATIONS[lang].documents.approvedLabel : TRANSLATIONS[lang].documents.draftLabel;
    if (lang === 'uz') return `Bayonnoma ${m[1]}-tahriri yangilandi (${st})`;
    if (lang === 'ru') return `Обновлена версия протокола ${m[1]} (${st})`;
    return detail;
  }

  m = detail.match(/^Exported Word DOCX protocol \((\w+)\)$/);
  if (m) {
    const targetName = TRANSLATIONS[lang].studio.shortLangs[m[1] as UiLanguage] ?? m[1];
    if (lang === 'uz') return `Word (.docx) bayonnoma yuklandi (${targetName})`;
    if (lang === 'ru') return `Выгружен протокол Word (.docx) (${targetName})`;
    return detail;
  }

  m = detail.match(/^Exported PDF protocol \((\w+)\)$/);
  if (m) {
    const targetName = TRANSLATIONS[lang].studio.shortLangs[m[1] as UiLanguage] ?? m[1];
    if (lang === 'uz') return `PDF bayonnoma yuklandi (${targetName})`;
    if (lang === 'ru') return `Выгружен PDF-протокол (${targetName})`;
    return detail;
  }

  m = detail.match(/^Registered new investigator account "([^"]+)"$/);
  if (m) {
    if (lang === 'uz') return `Yangi tergovchi hisobi ochildi: "${m[1]}"`;
    if (lang === 'ru') return `Зарегистрирован новый аккаунт следователя: "${m[1]}"`;
    return detail;
  }

  m = detail.match(/^Created (\w+) user "([^"]+)"$/);
  if (m) {
    const roleText = m[1] === 'admin' ? TRANSLATIONS[lang].admin.roleAdmin : TRANSLATIONS[lang].admin.roleInvestigator;
    if (lang === 'uz') return `Yangi foydalanuvchi yaratildi: "${m[2]}" (${roleText})`;
    if (lang === 'ru') return `Создан пользователь "${m[2]}" (${roleText})`;
    return detail;
  }

  m = detail.match(/^Updated user "([^"]+)" \(blocked=(\w+), role=(\w+)\)$/);
  if (m) {
    const roleText = m[3] === 'admin' ? TRANSLATIONS[lang].admin.roleAdmin : TRANSLATIONS[lang].admin.roleInvestigator;
    const blockText = m[2] === 'true' ? TRANSLATIONS[lang].admin.blockedStatus : TRANSLATIONS[lang].admin.activeStatus;
    if (lang === 'uz') return `Foydalanuvchi yangilandi: "${m[1]}" (${blockText}, ${roleText})`;
    if (lang === 'ru') return `Обновлён пользователь "${m[1]}" (${blockText}, ${roleText})`;
    return detail;
  }

  return detail;
}
