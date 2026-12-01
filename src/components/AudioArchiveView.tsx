import React, { useEffect, useState } from 'react';
import { Volume2, ShieldCheck } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { fetchAuthorizedBlob } from '../lib/api';
import { AudioRecord, InterrogationCase, UiLanguage } from '../types';

interface AudioArchiveViewProps {
  uiLang: UiLanguage;
  interrogations: InterrogationCase[];
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AudioArchiveView: React.FC<AudioArchiveViewProps> = ({
  uiLang,
  interrogations,
}) => {
  const t = TRANSLATIONS[uiLang];
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const records: Array<{ record: AudioRecord; parent: InterrogationCase }> = [];
  for (const c of interrogations) {
    for (const r of c.audioRecords) {
      records.push({ record: r, parent: c });
    }
  }

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handlePlay = async (recordId: string) => {
    setError(null);
    try {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      const blob = await fetchAuthorizedBlob(`/api/audio/${recordId}/stream`);
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setPlayingId(recordId);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.streamAudioFailed);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-[#1D2436]">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t.archive.heading}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t.archive.subheading}
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {audioUrl && playingId && (
        <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
            {playingId}
          </div>
          <audio controls autoPlay src={audioUrl} className="w-full sm:w-96 h-9" />
        </div>
      )}

      <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-x-auto">
        {records.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.archive.empty}
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/70 dark:bg-[#080A12]">
              <tr className="border-b border-slate-200 dark:border-[#1D2436] text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">{t.archive.colFile}</th>
                <th className="py-3.5 px-4">{t.archive.colCase}</th>
                <th className="py-3.5 px-4 text-right">{t.archive.colDuration}</th>
                <th className="py-3.5 px-4 text-right">{t.archive.colSize}</th>
                <th className="py-3.5 px-4">{t.archive.colHash}</th>
                <th className="py-3.5 px-4">{t.archive.colSecurity}</th>
                <th className="py-3.5 px-4 text-right">{t.archive.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1D2436] text-sm">
              {records.map(({ record, parent }) => (
                <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-[#121826] transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-900 dark:text-white whitespace-nowrap">
                    {record.fileName}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <div className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                      {parent.caseNumber}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {parent.subjectFullName}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-slate-600 dark:text-slate-300">
                    {formatDuration(record.durationSec)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-slate-600 dark:text-slate-300">
                    {formatSize(record.sizeBytes)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                    {record.sha256Hash.slice(0, 20)}…
                  </td>
                  <td className="py-3.5 px-4 text-xs text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>
                        {record.encrypted ? t.archive.encryptedLabel : t.archive.immutableLabel}
                      </span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handlePlay(record.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 dark:hover:bg-blue-600/25 rounded-lg transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t.archive.listenBtn}</span>
                    </button>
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
