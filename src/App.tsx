import { useCallback, useEffect, useState } from 'react';
import { AdminPanelView } from './components/AdminPanelView';
import { AudioArchiveView } from './components/AudioArchiveView';
import { AuthView } from './components/AuthView';
import { DashboardView } from './components/DashboardView';
import { DocumentCenterView } from './components/DocumentCenterView';
import { HistoryView } from './components/HistoryView';
import { InterrogationStudio } from './components/InterrogationStudio';
import { Layout } from './components/Layout';
import { SettingsView } from './components/SettingsView';
import { TRANSLATIONS } from './i18n/translations';
import {
  fetchAuthStatus,
  listInterrogations,
  setApiUiLang,
  setAuthToken,
  transcribeAudioBlob,
  uploadImmutableAudio,
} from './lib/api';
import { listOfflineAudio, removeOfflineAudio } from './lib/offlineAudioQueue';
import {
  AppSection,
  Department,
  InterrogationCase,
  PublicUser,
  SystemSettings,
  UiLanguage,
} from './types';

export default function App() {
  const [uiLang, setUiLang] = useState<UiLanguage>('uz');
  const [darkMode, setDarkMode] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [hasEnvAdminOverride, setHasEnvAdminOverride] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [user, setUser] = useState<PublicUser | null>(null);
  const [authDepartments, setAuthDepartments] = useState<Department[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [interrogations, setInterrogations] = useState<InterrogationCase[]>([]);

  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Update document lang attribute, page title, and API language header
  useEffect(() => {
    document.documentElement.lang = uiLang;
    document.title = TRANSLATIONS[uiLang].pageTitle;
    setApiUiLang(uiLang);
  }, [uiLang]);

  // Initial auth status check
  useEffect(() => {
    fetchAuthStatus()
      .then((res) => {
        setNeedsSetup(res.needsSetup);
        setHasEnvAdminOverride(res.hasEnvAdminOverride);
        setAuthDepartments(res.departments ?? []);
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  const refreshQueueCount = useCallback(async () => {
    try {
      const queued = await listOfflineAudio();
      setPendingSyncCount(queued.length);
    } catch {
      setPendingSyncCount(0);
    }
  }, []);

  const syncOfflineQueue = useCallback(async () => {
    if (!user || !navigator.onLine) return;
    try {
      const queued = await listOfflineAudio();
      setPendingSyncCount(queued.length);
      for (const item of queued) {
        if (item.kind === 'archive') {
          await uploadImmutableAudio({
            interrogationId: item.interrogationId,
            blob: item.blob,
            durationSec: item.durationSec,
            interruptionsJson: item.interruptionsJson ?? '[]',
          });
        } else {
          await transcribeAudioBlob({
            interrogationId: item.interrogationId,
            blob: item.blob,
            defaultSpeaker: item.defaultSpeaker ?? 'subject',
            baseOffsetSec: item.baseOffsetSec ?? 0,
            targetLanguage: item.targetLanguage ?? 'uz',
          });
        }
        await removeOfflineAudio(item.id);
      }
      await refreshQueueCount();
      if (queued.length > 0) {
        const res = await listInterrogations();
        setInterrogations(res.interrogations);
      }
    } catch {
      // will retry on next online event
    }
  }, [user, refreshQueueCount]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      void syncOfflineQueue();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    void refreshQueueCount();
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncOfflineQueue, refreshQueueCount]);

  const loadInterrogations = useCallback(async () => {
    try {
      const res = await listInterrogations();
      setInterrogations(res.interrogations);
    } catch {
      // handled when user interacts
    }
  }, []);

  const handleAuthenticated = async (data: {
    token: string;
    user: PublicUser;
    departments: Department[];
    settings: SystemSettings;
  }) => {
    setAuthToken(data.token);
    setUser(data.user);
    setDepartments(data.departments);
    setSettings(data.settings);
    setNeedsSetup(false);
    setActiveSection('dashboard');
    await loadInterrogations();
    void syncOfflineQueue();
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setUser(null);
    setInterrogations([]);
    setActiveCaseId(null);
    setActiveSection('dashboard');
  };

  const handleCaseUpdated = (updated: InterrogationCase) => {
    setInterrogations((prev) => {
      const exists = prev.some((c) => c.id === updated.id);
      if (!exists) return [updated, ...prev];
      return prev.map((c) => (c.id === updated.id ? updated : c));
    });
    setActiveCaseId(updated.id);
  };

  const handleOpenStudioForCase = (caseId: string) => {
    setActiveCaseId(caseId);
    setActiveSection('studio');
  };

  const handleOpenDocumentsForCase = (caseId: string) => {
    setActiveCaseId(caseId);
    setActiveSection('documents');
  };

  const handleStartNewInterrogation = () => {
    setActiveCaseId(null);
    setActiveSection('studio');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-[#040508] flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        …
      </div>
    );
  }

  if (!user) {
    return (
      <AuthView
        uiLang={uiLang}
        onChangeUiLang={setUiLang}
        needsSetup={needsSetup}
        hasEnvAdminOverride={hasEnvAdminOverride}
        departments={authDepartments}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const activeCase = interrogations.find((c) => c.id === activeCaseId) ?? null;

  return (
    <Layout
      user={user}
      uiLang={uiLang}
      onChangeUiLang={setUiLang}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      activeSection={activeSection}
      onSelectSection={(sec) => {
        if (sec === 'studio' && activeSection !== 'studio') {
          // Preserve activeCaseId if already chosen, or let user create a new one
        }
        setActiveSection(sec);
      }}
      onQuickStartInterrogation={handleStartNewInterrogation}
      onSignOut={handleSignOut}
      isOnline={isOnline}
      pendingSyncCount={pendingSyncCount}
    >
      {activeSection === 'dashboard' && (
        <DashboardView
          uiLang={uiLang}
          interrogations={interrogations}
          onStartNew={handleStartNewInterrogation}
          onOpenCase={handleOpenStudioForCase}
          onOpenProtocol={handleOpenDocumentsForCase}
          onCaseUpdated={handleCaseUpdated}
        />
      )}

      {activeSection === 'studio' && (
        <InterrogationStudio
          uiLang={uiLang}
          activeCase={activeCase}
          onCaseUpdated={handleCaseUpdated}
          onOpenDocuments={handleOpenDocumentsForCase}
          isOnline={isOnline}
          onQueueChanged={refreshQueueCount}
        />
      )}

      {activeSection === 'history' && (
        <HistoryView
          uiLang={uiLang}
          interrogations={interrogations}
          onOpenStudio={handleOpenStudioForCase}
          onOpenProtocol={handleOpenDocumentsForCase}
        />
      )}

      {activeSection === 'archive' && (
        <AudioArchiveView uiLang={uiLang} interrogations={interrogations} />
      )}

      {activeSection === 'documents' && (
        <DocumentCenterView
          uiLang={uiLang}
          interrogations={interrogations}
          selectedCaseId={activeCaseId}
          onSelectCaseId={setActiveCaseId}
          onCaseUpdated={handleCaseUpdated}
        />
      )}

      {activeSection === 'settings' && (
        <SettingsView
          uiLang={uiLang}
          user={user}
          departments={departments}
          onUserUpdated={setUser}
        />
      )}

      {activeSection === 'admin' && user.role === 'admin' && (
        <AdminPanelView
          uiLang={uiLang}
          onSettingsSynced={(newSettings) => {
            setSettings(newSettings);
            void loadInterrogations();
          }}
        />
      )}
    </Layout>
  );
}
