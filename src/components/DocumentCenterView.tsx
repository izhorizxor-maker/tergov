import React, { useEffect, useState } from 'react';
import { Download, Printer, CheckCircle2, Save, RotateCcw } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { fetchAuthorizedBlob, updateProtocol } from '../lib/api';
import { InterrogationCase, UiLanguage } from '../types';

interface DocumentCenterViewProps {
  uiLang: UiLanguage;
  interrogations: InterrogationCase[];
  selectedCaseId: string | null;
  onSelectCaseId: (id: string) => void;
  onCaseUpdated: (updated: InterrogationCase) => void;
}

export const DocumentCenterView: React.FC<DocumentCenterViewProps> = ({
  uiLang,
  interrogations,
  selectedCaseId,
  onSelectCaseId,
  onCaseUpdated,
}) => {
  const t = TRANSLATIONS[uiLang];
  const activeCase =
    interrogations.find((c) => c.id === selectedCaseId) ?? interrogations[0] ?? null;

  const [investigativeBody, setInvestigativeBody] = useState('');
  const [caseNumber, setCaseNumber] = useState('');
  const [interrogationDate, setInterrogationDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [investigatorInfo, setInvestigatorInfo] = useState('');
  const [subjectInfo, setSubjectInfo] = useState('');
  const [proceduralNotes, setProceduralNotes] = useState('');
  const [editNote, setEditNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeCase) return;
    setInvestigativeBody(activeCase.protocol.investigativeBody);
    setCaseNumber(activeCase.protocol.caseNumber);
    setInterrogationDate(activeCase.protocol.interrogationDate);
    setStartTime(activeCase.protocol.startTime);
    setEndTime(activeCase.protocol.endTime);
    setLocation(activeCase.protocol.location);
    setInvestigatorInfo(activeCase.protocol.investigatorInfo);
    setSubjectInfo(activeCase.protocol.subjectInfo);
    setProceduralNotes(activeCase.protocol.proceduralNotes);
  }, [activeCase?.id, activeCase?.updatedAt]);

  if (!activeCase) {
    return (
      <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl p-12 text-center">
        <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          {t.documents.heading}
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.documents.empty}</p>
      </div>
    );
  }

  const handleSave = async (approveFlag?: boolean) => {
    setError(null);
    setSaving(true);
    try {
      const res = await updateProtocol(activeCase.id, {
        protocolPatch: {
          investigativeBody,
          caseNumber,
          interrogationDate,
          startTime,
          endTime,
          location,
          investigatorInfo,
          subjectInfo,
          proceduralNotes,
        },
        note: editNote,
        approve: approveFlag,
      });
      onCaseUpdated(res.interrogation);
      setEditNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.updateProtocolFailed);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadDocx = async () => {
    setError(null);
    setDownloading(true);
    try {
      const blob = await fetchAuthorizedBlob(
        `/api/interrogations/${activeCase.id}/export/docx?lang=${uiLang}`
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const safeName = activeCase.caseNumber.replace(/[^a-zA-Z0-9_-]/g, '_') || activeCase.id;
      link.download = `Protocol_${safeName}.docx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.docxExportFailed);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPdf = async () => {
    setError(null);
    setDownloadingPdf(true);
    try {
      const blob = await fetchAuthorizedBlob(
        `/api/interrogations/${activeCase.id}/export/pdf?lang=${uiLang}`
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const safeName = activeCase.caseNumber.replace(/[^a-zA-Z0-9_-]/g, '_') || activeCase.id;
      link.download = `Protocol_${safeName}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.pdfExportFailed);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="no-print pb-5 border-b border-slate-200 dark:border-[#1D2436] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.documents.heading}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.documents.subheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeCase.id}
            onChange={(e) => onSelectCaseId(e.target.value)}
            aria-label={t.documents.selectCase}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {interrogations.map((c) => (
              <option key={c.id} value={c.id}>
                {c.caseNumber} — {c.subjectFullName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleDownloadDocx}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.documents.downloadDocx}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloadingPdf ? t.documents.downloadingPdf : t.documents.downloadPdf}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 dark:border-[#1D2436] bg-white dark:bg-[#0C0F18] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#121826] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.documents.printPdf}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="no-print p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Procedural Field Editor & Revision History */}
        <section className="no-print xl:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
            <div className="px-5 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436] flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                {activeCase.protocol.draftStatus === 'approved'
                  ? t.documents.approvedLabel
                  : t.documents.draftLabel}
              </span>
              {activeCase.protocol.draftStatus === 'approved' ? (
                <button
                  type="button"
                  onClick={() => handleSave(false)}
                  disabled={saving}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.documents.reopenDraftBtn}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSave(true)}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.documents.approveBtn}</span>
                </button>
              )}
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {t.documents.fields.investigativeBody}
                </label>
                <input
                  type="text"
                  value={investigativeBody}
                  onChange={(e) => setInvestigativeBody(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.documents.fields.caseNumber}
                  </label>
                  <input
                    type="text"
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.documents.fields.interrogationDate}
                  </label>
                  <input
                    type="date"
                    value={interrogationDate}
                    onChange={(e) => setInterrogationDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.documents.fields.startTime}
                  </label>
                  <input
                    type="text"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.documents.fields.endTime}
                  </label>
                  <input
                    type="text"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.documents.fields.location}
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {t.documents.fields.investigatorInfo}
                </label>
                <input
                  type="text"
                  value={investigatorInfo}
                  onChange={(e) => setInvestigatorInfo(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {t.documents.fields.subjectInfo}
                </label>
                <input
                  type="text"
                  value={subjectInfo}
                  onChange={(e) => setSubjectInfo(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {t.documents.fields.proceduralNotes}
                </label>
                <textarea
                  rows={3}
                  value={proceduralNotes}
                  onChange={(e) => setProceduralNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {t.documents.fields.editNote}
                </label>
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="button"
                onClick={() => handleSave()}
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t.documents.saveDraftBtn}</span>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436]">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {t.documents.revisionsTitle}
              </h2>
            </div>
            <div className="p-5">
              {activeCase.protocol.revisions.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.documents.noRevisions}</p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-[#1D2436] text-xs">
                  {activeCase.protocol.revisions.map((rev) => (
                    <li key={rev.id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {t.documents.versionPrefix} {rev.version} · {rev.editedByName}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="font-mono">{new Date(rev.editedAt).toLocaleString(t.locale)}</span> —{' '}
                        {rev.note}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Right: Official A4 Print-Ready Protocol Document Preview */}
        <section className="xl:col-span-7 print-only-document bg-white dark:bg-[#0C0F18] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#1D2436] rounded-xl p-8 sm:p-10">
          <div className="text-center pb-5 border-b border-slate-300 dark:border-[#242D42]">
            <div className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400">
              {activeCase.protocol.draftStatus === 'approved'
                ? t.documents.approvedLabel
                : t.documents.draftLabel}
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
              {t.documents.templateHeader}
            </h2>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              {t.documents.draftNotice}
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs border-b border-slate-200 dark:border-[#1D2436] pb-6">
            <div>
              <dt className="font-semibold text-slate-500 dark:text-slate-400">{t.documents.fields.investigativeBody}</dt>
              <dd className="mt-0.5 text-slate-900 dark:text-slate-100">{investigativeBody || '—'}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500 dark:text-slate-400">{t.documents.fields.caseNumber}</dt>
              <dd className="mt-0.5 font-mono text-slate-900 dark:text-slate-100">{caseNumber || '—'}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500 dark:text-slate-400">{t.documents.fields.interrogationDate}</dt>
              <dd className="mt-0.5 font-mono text-slate-900 dark:text-slate-100">
                {interrogationDate} ({startTime} – {endTime || '—'})
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500 dark:text-slate-400">{t.documents.fields.location}</dt>
              <dd className="mt-0.5 text-slate-900 dark:text-slate-100">{location || '—'}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500 dark:text-slate-400">{t.documents.fields.investigatorInfo}</dt>
              <dd className="mt-0.5 text-slate-900 dark:text-slate-100">{investigatorInfo || '—'}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500 dark:text-slate-400">{t.documents.fields.subjectInfo}</dt>
              <dd className="mt-0.5 text-slate-900 dark:text-slate-100">{subjectInfo || '—'}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-semibold text-slate-500 dark:text-slate-400">{t.documents.audioLinkLabel}</dt>
              <dd className="mt-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                {activeCase.audioRecords.length > 0
                  ? activeCase.audioRecords
                      .map((a) => `${a.fileName} (SHA-256: ${a.sha256Hash})`)
                      .join(' | ')
                  : '—'}
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">
              {t.documents.qaSectionTitle}
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-[#1D2436]">
              {activeCase.utterances.map((u) => (
                <div key={u.id} className="py-3 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    <span className="font-mono text-slate-500 dark:text-slate-400 mr-2">[{u.timestampLabel}]</span>
                    {u.speaker === 'investigator'
                      ? t.studio.speakerInvestigator
                      : t.studio.speakerSubject}
                    <span className="font-mono font-normal text-slate-500 dark:text-slate-400 ml-2">
                      ({t.studio.shortLangs[u.detectedLanguage]} → {t.studio.shortLangs[u.targetLanguage]})
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">
                        {t.studio.originalLabel}
                      </span>
                      <p className="text-slate-900 dark:text-slate-100 leading-relaxed">{u.originalText}</p>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 block">
                        {t.studio.translationLabel}
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{u.translatedText}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {proceduralNotes && (
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-[#1D2436] text-xs">
              <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.documents.fields.proceduralNotes}
              </div>
              <p className="text-slate-900 dark:text-slate-100 whitespace-pre-wrap">{proceduralNotes}</p>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-300 dark:border-[#242D42] grid grid-cols-2 gap-8 text-xs text-slate-700 dark:text-slate-300">
            <div>
              <div className="font-semibold">{t.studio.speakerInvestigator}:</div>
              <div className="mt-6 border-b border-slate-400 dark:border-slate-600 w-48" />
            </div>
            <div>
              <div className="font-semibold">{t.studio.speakerSubject}:</div>
              <div className="mt-6 border-b border-slate-400 dark:border-slate-600 w-48" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
