import React, { useMemo, useState } from 'react';
import { Search, Mic, FileText } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { InterrogationCase, InterrogationStatus, UiLanguage } from '../types';

interface HistoryViewProps {
  uiLang: UiLanguage;
  interrogations: InterrogationCase[];
  onOpenStudio: (caseId: string) => void;
  onOpenProtocol: (caseId: string) => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  uiLang,
  interrogations,
  onOpenStudio,
  onOpenProtocol,
}) => {
  const t = TRANSLATIONS[uiLang];
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | InterrogationStatus>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return interrogations.filter((c) => {
      if (statusFilter === 'active') {
        if (c.status !== 'draft' && c.status !== 'recording' && c.status !== 'paused') {
          return false;
        }
      } else if (statusFilter !== 'all' && c.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.caseNumber.toLowerCase().includes(q) ||
        c.subjectFullName.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
      );
    });
  }, [interrogations, query, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-[#1D2436] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t.history.heading}
        </h1>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.history.searchPlaceholder}
              className="pl-9 pr-3.5 py-2 text-xs sm:w-72 rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center p-0.5 bg-slate-100 dark:bg-[#080A12] border border-slate-200 dark:border-[#1D2436] rounded-lg shrink-0">
            {(
              [
                { id: 'all', label: t.history.filterAll },
                { id: 'active', label: t.history.filterRecording },
                { id: 'completed', label: t.history.filterCompleted },
                { id: 'approved', label: t.history.filterApproved },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.history.noResults}
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/70 dark:bg-[#080A12]">
              <tr className="border-b border-slate-200 dark:border-[#1D2436] text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">{t.history.colCase}</th>
                <th className="py-3.5 px-4">{t.history.colSubject}</th>
                <th className="py-3.5 px-4">{t.history.colDate}</th>
                <th className="py-3.5 px-4 text-right">{t.history.colDuration}</th>
                <th className="py-3.5 px-4">{t.history.colLanguages}</th>
                <th className="py-3.5 px-4">{t.history.colStatus}</th>
                <th className="py-3.5 px-4 text-right">{t.history.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1D2436] text-sm">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-[#121826] transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                    {c.caseNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {c.subjectFullName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t.studio.roles[c.subjectRole] ?? c.subjectRole} · {c.location}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {c.protocol.interrogationDate}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {formatDuration(c.durationSec)}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {t.studio.shortLangs[c.speechLanguageMode]} → {t.studio.shortLangs[c.targetTranslationLanguage]}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {t.statusLabels[c.status]}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenStudio(c.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 dark:hover:bg-blue-600/25 rounded-lg transition-colors cursor-pointer"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>{t.history.openStudio}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenProtocol(c.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#06080E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#121826] rounded-lg transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{t.history.openProtocol}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
