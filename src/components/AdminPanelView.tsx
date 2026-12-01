import React, { useEffect, useState } from 'react';
import { Download, UserPlus, Ban, CheckCircle2 } from 'lucide-react';
import { TRANSLATIONS, localizeAuditDetail } from '../i18n/translations';
import {
  adminCreateUser,
  adminUpdateSettings,
  adminUpdateUser,
  fetchAdminOverview,
  fetchAuthorizedBlob,
} from '../lib/api';
import {
  AuditLogEntry,
  Department,
  PublicUser,
  SystemSettings,
  TechnicalErrorEntry,
  UiLanguage,
} from '../types';

interface AdminPanelViewProps {
  uiLang: UiLanguage;
  onSettingsSynced: (settings: SystemSettings) => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  uiLang,
  onSettingsSynced,
}) => {
  const t = TRANSLATIONS[uiLang];
  const [tab, setTab] = useState<'users' | 'audit' | 'errors' | 'system'>('users');
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [technicalErrors, setTechnicalErrors] = useState<TechnicalErrorEntry[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create User State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rankOrTitle, setRankOrTitle] = useState('');
  const [departmentId, setDepartmentId] = useState('dept-general');
  const [role, setRole] = useState<'investigator' | 'admin'>('investigator');
  const [permCreate, setPermCreate] = useState(true);
  const [permExport, setPermExport] = useState(true);
  const [permDeptAll, setPermDeptAll] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminOverview();
      setUsers(res.users);
      setDepartments(res.departments);
      setAuditLogs(res.auditLogs);
      setTechnicalErrors(res.technicalErrors);
      setSettings(res.settings);
      if (res.departments.length > 0) {
        setDepartmentId((prev) => prev || res.departments[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.adminLoadFailed);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await adminCreateUser({
        username,
        password,
        fullName,
        rankOrTitle,
        departmentId,
        role,
        permissions: {
          canCreateInterrogation: permCreate,
          canExportDocuments: permExport,
          canAccessAllDepartmentCases: permDeptAll,
        },
      });
      setUsername('');
      setPassword('');
      setFullName('');
      setRankOrTitle('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.createUserFailed);
    }
  };

  const handleToggleBlock = async (user: PublicUser) => {
    setError(null);
    try {
      await adminUpdateUser(user.id, { blocked: !user.blocked });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.updateFailed);
    }
  };

  const handleChangeDept = async (userId: string, newDeptId: string) => {
    setError(null);
    try {
      await adminUpdateUser(userId, { departmentId: newDeptId });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.departmentUpdateFailed);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setError(null);
    try {
      const res = await adminUpdateSettings(settings);
      setSettings(res.settings);
      onSettingsSynced(res.settings);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.settingsUpdateFailed);
    }
  };

  const handleDownloadBackup = async () => {
    setError(null);
    try {
      const blob = await fetchAuthorizedBlob('/api/admin/backup');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ai-tergovchi-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.backupFailed);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-[#1D2436] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.admin.heading}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.admin.subheading}
          </p>
        </div>

        <div className="flex items-center p-0.5 bg-slate-100 dark:bg-[#080A12] border border-slate-200 dark:border-[#1D2436] rounded-lg overflow-x-auto">
          {(['users', 'audit', 'errors', 'system'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === key
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.admin.tabs[key]}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8 bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl text-sm text-slate-500">
          …
        </div>
      ) : tab === 'users' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Create Investigator / Admin User */}
          <form
            onSubmit={handleCreateUser}
            className="lg:col-span-4 bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden"
          >
            <div className="flex items-center gap-2 px-5 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436]">
              <UserPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {t.admin.createUserTitle}
              </h2>
            </div>

            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {t.auth.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {t.auth.rankOrTitle}
                </label>
                <input
                  type="text"
                  value={rankOrTitle}
                  onChange={(e) => setRankOrTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.auth.username}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.auth.password}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.auth.uniquePasswordHint}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.admin.roleLabel}
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'investigator' | 'admin')}
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E]"
                  >
                    <option value="investigator">{t.admin.roleInvestigator}</option>
                    <option value="admin">{t.admin.roleAdmin}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.admin.departmentLabel}
                  </label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E]"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name[uiLang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5 pt-1 text-xs text-slate-700 dark:text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permCreate}
                    onChange={(e) => setPermCreate(e.target.checked)}
                  />
                  <span>{t.admin.permCreate}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permExport}
                    onChange={(e) => setPermExport(e.target.checked)}
                  />
                  <span>{t.admin.permExport}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permDeptAll}
                    onChange={(e) => setPermDeptAll(e.target.checked)}
                  />
                  <span>{t.admin.permDeptAll}</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {t.admin.createUserBtn}
              </button>
            </div>
          </form>

          {/* Users Table */}
          <div className="lg:col-span-8 bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/70 dark:bg-[#080A12]">
                <tr className="border-b border-slate-200 dark:border-[#1D2436] text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">{t.auth.fullName}</th>
                  <th className="py-3.5 px-4">{t.admin.roleLabel}</th>
                  <th className="py-3.5 px-4">{t.admin.departmentLabel}</th>
                  <th className="py-3.5 px-4">{t.history.colStatus}</th>
                  <th className="py-3.5 px-4 text-right">{t.history.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1D2436] text-xs">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-[#121826] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{u.fullName}</div>
                      <div className="font-mono text-slate-500 dark:text-slate-400">
                        @{u.username} · {u.rankOrTitle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {u.role === 'admin' ? t.admin.roleAdmin : t.admin.roleInvestigator}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.departmentId}
                        onChange={(e) => handleChangeDept(u.id, e.target.value)}
                        className="px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-[#242D42] bg-white dark:bg-[#06080E] max-w-[200px]"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name[uiLang]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      {u.blocked ? (
                        <span className="text-red-600 dark:text-red-400 font-semibold">
                          {t.admin.blockedStatus}
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                          {t.admin.activeStatus}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleBlock(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#06080E] rounded-lg hover:bg-slate-100 dark:hover:bg-[#121826] font-medium cursor-pointer"
                      >
                        {u.blocked ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{t.admin.unblockBtn}</span>
                          </>
                        ) : (
                          <>
                            <Ban className="w-3.5 h-3.5 text-red-600" />
                            <span>{t.admin.blockBtn}</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'audit' ? (
        <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-x-auto">
          <div className="px-5 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436]">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.admin.auditTitle}
            </h2>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50/50 dark:bg-[#080A12]">
              <tr className="border-b border-slate-200 dark:border-[#1D2436] text-slate-500">
                <th className="py-2.5 px-4">{t.history.colDate}</th>
                <th className="py-2.5 px-4">{t.auth.username}</th>
                <th className="py-2.5 px-4">{t.history.colActions}</th>
                <th className="py-2.5 px-4">{t.admin.auditDetailCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1D2436]">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-[#121826] transition-colors">
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString(t.locale)}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-900 dark:text-white whitespace-nowrap">
                    @{log.username}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                    {t.admin.auditActions[log.action] ?? log.action}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">
                    {localizeAuditDetail(log.detail, uiLang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === 'errors' ? (
        <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
          <div className="px-5 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436]">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.admin.errorsTitle}
            </h2>
          </div>
          <div className="p-5">
            {technicalErrors.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.admin.noErrors}</p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-[#1D2436] text-xs">
                {technicalErrors.map((errItem) => (
                  <div key={errItem.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="font-mono text-red-700 dark:text-red-400">
                      {new Date(errItem.timestamp).toLocaleString(t.locale)} · {errItem.source}
                    </div>
                    <div className="mt-1 text-slate-800 dark:text-slate-200">{errItem.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        settings && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <form
              onSubmit={handleSaveSettings}
              className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436]">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {t.admin.systemTitle}
                </h2>
              </div>

              <div className="p-6 space-y-4">
                <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enforceTwoFactor}
                    onChange={(e) =>
                      setSettings({ ...settings, enforceTwoFactor: e.target.checked })
                    }
                    className="mt-0.5"
                  />
                  <span>{t.admin.enforce2fa}</span>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.allowAdminCaseAccess}
                    onChange={(e) =>
                      setSettings({ ...settings, allowAdminCaseAccess: e.target.checked })
                    }
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">
                      {t.admin.allowAdminCaseAccess}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                      {t.admin.allowAdminCaseAccessDesc}
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.audioEncryptionEnabled}
                    onChange={(e) =>
                      setSettings({ ...settings, audioEncryptionEnabled: e.target.checked })
                    }
                    className="mt-0.5"
                  />
                  <span>{t.admin.audioEncryption}</span>
                </label>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.admin.retentionDays}
                  </label>
                  <input
                    type="number"
                    min={30}
                    max={3650}
                    value={settings.retentionDays}
                    onChange={(e) =>
                      setSettings({ ...settings, retentionDays: Number(e.target.value) || 365 })
                    }
                    className="w-36 px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E]"
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {t.admin.saveSettingsBtn}
                </button>
              </div>
            </form>

            <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
              <div className="px-6 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436]">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {t.admin.tabs.system}
                </h2>
              </div>
              <div className="p-6">
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 dark:border-[#1D2436] bg-white dark:bg-[#06080E] hover:bg-slate-100 dark:hover:bg-[#121826] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.admin.downloadBackupBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};
