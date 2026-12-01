import React, { useEffect, useState } from 'react';
import {
  Lock,
  ShieldCheck,
  KeyRound,
  ArrowLeft,
  Mic,
  Languages,
  Sparkles,
  FileText,
  UserPlus,
  LogIn,
  Shield,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { bootstrapAdmin, login, registerAccount, verifyTwoFactorLogin } from '../lib/api';
import { Department, PublicUser, SystemSettings, UiLanguage } from '../types';

interface AuthViewProps {
  uiLang: UiLanguage;
  onChangeUiLang: (lang: UiLanguage) => void;
  needsSetup: boolean;
  hasEnvAdminOverride: boolean;
  departments: Department[];
  onAuthenticated: (data: {
    token: string;
    user: PublicUser;
    departments: Department[];
    settings: SystemSettings;
  }) => void;
}

type AuthMode = 'signin' | 'register' | 'admin';

const BACKDROP_IMAGE = '/src/assets/images/auth_console_backdrop_1796053810582.jpg';

export const AuthView: React.FC<AuthViewProps> = ({
  uiLang,
  onChangeUiLang,
  needsSetup,
  hasEnvAdminOverride,
  departments,
  onAuthenticated,
}) => {
  const t = TRANSLATIONS[uiLang];
  const [mode, setMode] = useState<AuthMode>(needsSetup ? 'admin' : 'signin');
  const [username, setUsername] = useState(needsSetup ? 'admin' : '');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rankOrTitle, setRankOrTitle] = useState('');
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? 'dept-general');
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (departments.length > 0 && !departments.some((d) => d.id === departmentId)) {
      setDepartmentId(departments[0].id);
    }
  }, [departments, departmentId]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setChallengeToken(null);
    setTwoFactorCode('');
    setPassword('');
    if (next === 'admin' && needsSetup && !username) {
      setUsername('admin');
    } else if (next !== 'admin' && username === 'admin' && needsSetup) {
      setUsername('');
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await bootstrapAdmin({
        username,
        password,
        fullName,
        rankOrTitle,
      });
      onAuthenticated(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.setupFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await registerAccount({
        username,
        password,
        fullName,
        rankOrTitle,
        departmentId,
      });
      onAuthenticated(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.registerFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login({ username, password });
      if (res.requiresTwoFactor && res.challengeToken) {
        setChallengeToken(res.challengeToken);
      } else if (res.token && res.user && res.departments && res.settings) {
        onAuthenticated({
          token: res.token,
          user: res.user,
          departments: res.departments,
          settings: res.settings,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.loginFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken) return;
    setError(null);
    setLoading(true);
    try {
      const res = await verifyTwoFactorLogin({
        challengeToken,
        code: twoFactorCode,
      });
      onAuthenticated(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.verifyFailed);
    } finally {
      setLoading(false);
    }
  };

  const capabilityCards = [
    { icon: Mic, title: t.topBar.startInterrogation, desc: t.dashboard.workflowSteps[1] },
    { icon: Languages, title: t.studio.tabs.transcript, desc: t.dashboard.workflowSteps[2] },
    { icon: Sparkles, title: t.studio.tabs.analysis, desc: t.dashboard.workflowSteps[3] },
    { icon: FileText, title: t.nav.documents, desc: t.dashboard.workflowSteps[4] },
  ];

  const isSetupView = mode === 'admin' && needsSetup;

  const headerTitle = challengeToken
    ? t.auth.twoFactorTitle
    : isSetupView
      ? t.auth.setupTitle
      : mode === 'register'
        ? t.auth.registerTitle
        : mode === 'admin'
          ? t.auth.adminLoginTitle
          : t.auth.loginTitle;

  const headerSubtitle = challengeToken
    ? t.auth.twoFactorSubtitle
    : isSetupView
      ? t.auth.setupSubtitle
      : mode === 'register'
        ? t.auth.registerSubtitle
        : mode === 'admin'
          ? t.auth.adminLoginSubtitle
          : t.auth.loginSubtitle;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#040508] text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="h-16 px-6 lg:px-10 border-b border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#080A10] flex items-center justify-between gap-8 shrink-0">
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="font-display text-base font-bold tracking-tight whitespace-nowrap shrink-0">
            {t.brandName}
          </span>
        </div>

        <div
          className="flex items-center p-1 bg-slate-100 dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-lg shrink-0"
          role="group"
          aria-label={t.topBar.uiLanguageLabel}
        >
          {(['uz', 'ru', 'en'] as UiLanguage[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onChangeUiLang(lang)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                uiLang === lang
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Clear Product Explanation Panel */}
        <section className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#040508] border-r border-slate-200 dark:border-[#1D2436]">
          <img
            src={BACKDROP_IMAGE}
            alt={t.brandName}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#040508] via-[#040508]/90 to-[#040508]/65"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col justify-center p-12 max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white leading-tight">
              {t.pageTitle}
            </h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              {t.dashboard.subheading}
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {capabilityCards.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#080A12]/90 border border-[#1D2436]"
                  >
                    <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.title}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Authentication Console */}
        <section className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
            {/* 3 Primary Entry Mode Buttons */}
            {!challengeToken && (
              <div
                className="grid grid-cols-3 gap-1.5 p-2 bg-slate-100 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436]"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => switchMode('signin')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#121826]'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.auth.tabSignIn}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'register'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#121826]'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.auth.tabNewAccount}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'admin'}
                  onClick={() => switchMode('admin')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'admin'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#121826]'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.auth.tabAdmin}</span>
                </button>
              </div>
            )}

            <div className="p-7 sm:p-8">
              <div className="mb-6 pb-5 border-b border-slate-200 dark:border-[#1D2436]">
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-600/15 border border-blue-200 dark:border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                  {challengeToken ? (
                    <KeyRound className="w-5 h-5" />
                  ) : mode === 'register' ? (
                    <UserPlus className="w-5 h-5" />
                  ) : mode === 'admin' ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {headerTitle}
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {headerSubtitle}
                </p>
              </div>

              {hasEnvAdminOverride && mode === 'admin' && !needsSetup && !challengeToken && (
                <div className="mb-4 p-3 rounded-lg bg-slate-100 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436] text-xs text-slate-700 dark:text-slate-300">
                  {t.auth.envOverrideNote}
                </div>
              )}

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-sm text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              {challengeToken ? (
                <form onSubmit={handleVerify2fa} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.code2fa}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value)}
                      placeholder="000000"
                      className="w-full px-3.5 py-2.5 text-base font-mono tracking-widest rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {t.auth.verify2faBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChallengeToken(null);
                      setTwoFactorCode('');
                      setError(null);
                    }}
                    className="w-full py-2 px-4 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {t.auth.backToLogin}
                  </button>
                </form>
              ) : isSetupView ? (
                <form onSubmit={handleBootstrap} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.auth.fullNamePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.rankOrTitle}
                    </label>
                    <input
                      type="text"
                      value={rankOrTitle}
                      onChange={(e) => setRankOrTitle(e.target.value)}
                      placeholder={t.auth.rankPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.username}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.password}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {t.auth.uniquePasswordHint}
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {t.auth.claimAdminBtn}
                  </button>
                </form>
              ) : mode === 'register' ? (
                <form onSubmit={handleRegister} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.fullName} *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.auth.fullNamePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.auth.rankOrTitle}
                      </label>
                      <input
                        type="text"
                        value={rankOrTitle}
                        onChange={(e) => setRankOrTitle(e.target.value)}
                        placeholder={t.auth.investigatorRankPlaceholder}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    {departments.length > 0 && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          {t.auth.departmentLabel}
                        </label>
                        <select
                          value={departmentId}
                          onChange={(e) => setDepartmentId(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name[uiLang]}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.username} *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.password} *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {t.auth.uniquePasswordHint}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {t.auth.registerBtn}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.username}
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.auth.password}
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {t.auth.signInBtn}
                  </button>
                </form>
              )}

              <p className="mt-6 pt-4 border-t border-slate-200 dark:border-[#1D2436] text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.auth.securityFooter}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
