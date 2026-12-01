import React from 'react';
import {
  LayoutDashboard,
  Mic,
  History,
  FileAudio,
  FileText,
  Settings,
  Shield,
  ShieldCheck,
  LogOut,
  Sun,
  Moon,
  WifiOff,
  RefreshCw,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { AppSection, PublicUser, UiLanguage } from '../types';

interface LayoutProps {
  user: PublicUser;
  uiLang: UiLanguage;
  onChangeUiLang: (lang: UiLanguage) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  onQuickStartInterrogation: () => void;
  onSignOut: () => void;
  isOnline: boolean;
  pendingSyncCount: number;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  user,
  uiLang,
  onChangeUiLang,
  darkMode,
  onToggleDarkMode,
  activeSection,
  onSelectSection,
  onQuickStartInterrogation,
  onSignOut,
  isOnline,
  pendingSyncCount,
  children,
}) => {
  const t = TRANSLATIONS[uiLang];
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navItems: Array<{
    id: AppSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    adminOnly?: boolean;
  }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'studio', label: t.nav.studio, icon: Mic },
    { id: 'history', label: t.nav.history, icon: History },
    { id: 'archive', label: t.nav.archive, icon: FileAudio },
    { id: 'documents', label: t.nav.documents, icon: FileText },
    { id: 'settings', label: t.nav.settings, icon: Settings },
    { id: 'admin', label: t.nav.admin, icon: Shield, adminOnly: true },
  ];

  const visibleNav = navItems.filter((item) => !item.adminOnly || user.role === 'admin');
  const activeNavLabel = visibleNav.find((n) => n.id === activeSection)?.label ?? t.nav.dashboard;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#040508] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#080A10]">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-200 dark:border-[#1D2436]">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="font-display text-sm font-bold tracking-tight whitespace-nowrap truncate">
            {t.brandName}
          </span>
        </div>

        <div className="p-4 pb-2">
          <button
            type="button"
            onClick={onQuickStartInterrogation}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.topBar.startInterrogation}</span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto" aria-label={t.nav.menu}>
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/40'
                    : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#121826]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-[#1D2436] space-y-3 bg-slate-50/50 dark:bg-[#06080E]">
          <div className="text-xs">
            <div className="font-semibold text-slate-900 dark:text-white truncate">{user.fullName}</div>
            <div className="text-slate-500 dark:text-slate-400 truncate mt-0.5 font-mono text-[11px]">
              {user.rankOrTitle} · @{user.username}
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#0C0F18] rounded-lg hover:bg-slate-100 dark:hover:bg-[#121826] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.nav.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="no-print h-16 px-4 lg:px-8 border-b border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#080A10] flex items-center justify-between gap-8 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="lg:hidden font-display text-sm font-bold tracking-tight whitespace-nowrap">
              {t.brandName}
            </span>
            <span className="hidden lg:inline text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {t.brandName}
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              /
            </span>
            <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {activeNavLabel}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* System Language Switcher (UZ / RU / EN) */}
            <div
              className="flex items-center p-1 bg-slate-100 dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-lg"
              role="group"
              aria-label={t.topBar.uiLanguageLabel}
            >
              {(['uz', 'ru', 'en'] as UiLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChangeUiLang(lang)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    uiLang === lang
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? t.topBar.themeLight : t.topBar.themeDark}
              aria-label={darkMode ? t.topBar.themeLight : t.topBar.themeDark}
              className="p-2 rounded-lg border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#0C0F18] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#121826] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onQuickStartInterrogation}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{t.topBar.startInterrogation}</span>
            </button>
          </div>
        </header>

        {/* Network / Offline Sync Notification Strip */}
        {(!isOnline || pendingSyncCount > 0) && (
          <div className="no-print px-4 lg:px-8 py-2 bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            {!isOnline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span>{t.topBar.offlineBadge}</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span>
                  {t.topBar.syncPending}: {pendingSyncCount}
                </span>
              </>
            )}
          </div>
        )}

        {/* Viewport Content */}
        <main className="flex-1 p-4 lg:p-8 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="no-print lg:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-[#080A10] border-t border-slate-200 dark:border-[#1D2436] flex items-center justify-around px-1 py-1 z-40"
        aria-label={t.nav.menu}
      >
        {visibleNav.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSelectSection(item.id);
              }}
              className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="max-w-[64px] truncate">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-600 dark:text-slate-400 cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span className="max-w-[64px] truncate">{t.nav.menu}</span>
        </button>
      </nav>

      {mobileMenuOpen && (
        <div className="no-print lg:hidden fixed inset-x-0 bottom-14 bg-white dark:bg-[#080A10] border-t border-slate-200 dark:border-[#1D2436] p-4 space-y-2 z-40">
          {visibleNav.slice(4).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSelectSection(item.id);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#121826] cursor-pointer"
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onSignOut();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-[#121826] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.nav.signOut}</span>
          </button>
        </div>
      )}
    </div>
  );
};
