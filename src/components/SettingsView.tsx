import React, { useState } from 'react';
import { KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { changePassword, confirmTwoFactor, setupTwoFactor } from '../lib/api';
import { Department, PublicUser, UiLanguage } from '../types';

interface SettingsViewProps {
  uiLang: UiLanguage;
  user: PublicUser;
  departments: Department[];
  onUserUpdated: (user: PublicUser) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  uiLang,
  user,
  departments,
  onUserUpdated,
}) => {
  const t = TRANSLATIONS[uiLang];
  const dept = departments.find((d) => d.id === user.departmentId);

  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [totpPreview, setTotpPreview] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [twoFaMsg, setTwoFaMsg] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMessage, setPwMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleStart2fa = async () => {
    setError(null);
    setTwoFaMsg(null);
    try {
      const res = await setupTwoFactor();
      setTotpSecret(res.secret);
      setTotpPreview(res.currentCodePreview);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.twoFaSetupFailed);
    }
  };

  const handleConfirm2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await confirmTwoFactor({ code: totpCode, enable: true });
      onUserUpdated(res.user);
      setTotpSecret(null);
      setTotpPreview(null);
      setTotpCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.invalidCode);
    }
  };

  const handleDisable2fa = async () => {
    setError(null);
    try {
      const res = await confirmTwoFactor({ enable: false });
      onUserUpdated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.disableTwoFaFailed);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPwMessage(null);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setPwMessage(t.settings.passwordUpdated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.passwordUpdateFailed);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-[#1D2436]">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t.settings.heading}
        </h1>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Profile Summary */}
      <section className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {t.settings.profileTitle}
          </h2>
        </div>
        <dl className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436]">
            <dt className="text-xs text-slate-500 dark:text-slate-400">{t.auth.fullName}</dt>
            <dd className="font-semibold text-slate-900 dark:text-white mt-1">{user.fullName}</dd>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436]">
            <dt className="text-xs text-slate-500 dark:text-slate-400">{t.auth.username}</dt>
            <dd className="font-mono text-blue-600 dark:text-blue-400 mt-1">@{user.username}</dd>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436]">
            <dt className="text-xs text-slate-500 dark:text-slate-400">{t.auth.rankOrTitle}</dt>
            <dd className="text-slate-900 dark:text-white mt-1">{user.rankOrTitle}</dd>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436]">
            <dt className="text-xs text-slate-500 dark:text-slate-400">{t.admin.departmentLabel}</dt>
            <dd className="text-slate-900 dark:text-white mt-1">
              {dept ? dept.name[uiLang] : user.departmentId}
            </dd>
          </div>
        </dl>
      </section>

      {/* Two-Factor Authentication */}
      <section className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436] flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {t.settings.twoFactorTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.settings.twoFactorDesc}
            </p>
          </div>

          {user.twoFactorEnabled ? (
            <button
              type="button"
              onClick={handleDisable2fa}
              className="px-3.5 py-2 border border-red-300 dark:border-red-900/70 text-red-700 dark:text-red-300 text-xs font-semibold rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer shrink-0"
            >
              {t.settings.disable2faBtn}
            </button>
          ) : (
            !totpSecret && (
              <button
                type="button"
                onClick={handleStart2fa}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0"
              >
                {t.settings.enable2faBtn}
              </button>
            )
          )}
        </div>

        <div className="p-6 space-y-4">
          {user.twoFactorEnabled && (
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>{t.admin.activeStatus}</span>
            </div>
          )}

          {twoFaMsg && <p className="text-xs text-emerald-600">{twoFaMsg}</p>}

          {totpSecret && (
            <form onSubmit={handleConfirm2fa} className="space-y-3">
              <p className="text-xs text-slate-700 dark:text-slate-300">{t.settings.setup2faStep}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs p-3.5 rounded-lg bg-slate-50 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436]">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{t.settings.totpSecretLabel}</div>
                  <div className="mt-1 font-mono font-semibold text-slate-900 dark:text-white break-all">
                    {totpSecret}
                  </div>
                </div>
                {totpPreview && (
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.settings.totpPreviewLabel}</div>
                    <div className="mt-1 font-mono text-base font-bold tracking-widest text-blue-600 dark:text-blue-400">
                      {totpPreview}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder={t.settings.confirmCodePlaceholder}
                  className="w-40 px-3 py-2 text-sm font-mono tracking-widest rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {t.settings.confirm2faBtn}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Change Password */}
      <section className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436] flex items-center gap-2">
          <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {t.settings.passwordTitle}
          </h2>
        </div>

        <div className="p-6">
          {pwMessage && (
            <div className="mb-3 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/70 text-xs text-emerald-700 dark:text-emerald-300">
              {pwMessage}
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="space-y-3 max-w-sm">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t.settings.currentPassword}
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                {t.settings.newPassword}
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t.auth.uniquePasswordHint}
              </p>
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {t.settings.updatePasswordBtn}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
