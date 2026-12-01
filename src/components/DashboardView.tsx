import React, { useEffect, useState } from 'react';
import {
  Mic,
  FileText,
  FolderOpen,
  Clock,
  FileAudio,
  CheckCircle2,
  X,
  Edit3,
  Save,
  ChevronRight,
  Scale,
  User,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { updateInterrogationState } from '../lib/api';
import { InterrogationCase, SubjectRole, UiLanguage } from '../types';

interface DashboardViewProps {
  uiLang: UiLanguage;
  interrogations: InterrogationCase[];
  onStartNew: () => void;
  onOpenCase: (id: string) => void;
  onOpenProtocol: (id: string) => void;
  onCaseUpdated: (updated: InterrogationCase) => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  uiLang,
  interrogations,
  onStartNew,
  onOpenCase,
  onOpenProtocol,
  onCaseUpdated,
}) => {
  const t = TRANSLATIONS[uiLang];

  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Edit form state
  const [editFullName, setEditFullName] = useState('');
  const [editIdentifier, setEditIdentifier] = useState('');
  const [editRole, setEditRole] = useState<SubjectRole>('witness');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editBirthDate, setEditBirthDate] = useState('');
  const [editCitizenship, setEditCitizenship] = useState('');
  const [editMaritalStatus, setEditMaritalStatus] = useState('');
  const [editOccupation, setEditOccupation] = useState('');
  const [editConvictionCount, setEditConvictionCount] = useState('0');
  const [editConvictionHistory, setEditConvictionHistory] = useState('');
  const [editPreviousOffenses, setEditPreviousOffenses] = useState('');
  const [editAdditionalNotes, setEditAdditionalNotes] = useState('');

  const selectedCase = interrogations.find((c) => c.id === selectedCaseId) ?? null;

  useEffect(() => {
    if (!selectedCase) return;
    setEditFullName(selectedCase.subjectFullName);
    setEditIdentifier(selectedCase.subjectIdentifier || '');
    setEditRole(selectedCase.subjectRole);
    setEditPhone(selectedCase.subjectPhone || '');
    setEditAddress(selectedCase.subjectAddress || '');
    setEditBirthDate(selectedCase.subjectProfile?.birthDate || '');
    setEditCitizenship(selectedCase.subjectProfile?.citizenship || '');
    setEditMaritalStatus(selectedCase.subjectProfile?.maritalStatus || '');
    setEditOccupation(selectedCase.subjectProfile?.occupation || '');
    setEditConvictionCount(
      selectedCase.subjectProfile?.convictionCount !== undefined
        ? String(selectedCase.subjectProfile.convictionCount)
        : '0'
    );
    setEditConvictionHistory(selectedCase.subjectProfile?.convictionHistory || '');
    setEditPreviousOffenses(selectedCase.subjectProfile?.previousOffenses || '');
    setEditAdditionalNotes(selectedCase.subjectProfile?.additionalNotes || '');
    setSaveError(null);
  }, [selectedCase]);

  useEffect(() => {
    if (!selectedCaseId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditing(false);
        setSelectedCaseId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCaseId]);

  const totalCases = interrogations.length;
  const activeOrDraft = interrogations.filter(
    (c) => c.status === 'draft' || c.status === 'recording' || c.status === 'paused'
  ).length;
  const totalAudio = interrogations.reduce((acc, c) => acc + c.audioRecords.length, 0);
  const approvedCount = interrogations.filter((c) => c.protocol.draftStatus === 'approved').length;

  const openPersonModal = (caseId: string) => {
    setEditing(false);
    setSaveError(null);
    setSelectedCaseId(caseId);
  };

  const handleSaveDossier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    setSaving(true);
    setSaveError(null);
    try {
      const parsedConvictions =
        editConvictionCount.trim() !== '' && Number.isFinite(Number(editConvictionCount))
          ? Math.max(0, Math.floor(Number(editConvictionCount)))
          : 0;

      const res = await updateInterrogationState(selectedCase.id, {
        subjectFullName: editFullName.trim() || selectedCase.subjectFullName,
        subjectIdentifier: editIdentifier.trim(),
        subjectRole: editRole,
        subjectPhone: editPhone.trim(),
        subjectAddress: editAddress.trim(),
        subjectProfile: {
          birthDate: editBirthDate.trim(),
          citizenship: editCitizenship.trim(),
          maritalStatus: editMaritalStatus.trim(),
          occupation: editOccupation.trim(),
          convictionCount: parsedConvictions,
          convictionHistory: editConvictionHistory.trim(),
          previousOffenses: editPreviousOffenses.trim(),
          additionalNotes: editAdditionalNotes.trim(),
        },
      });
      onCaseUpdated(res.interrogation);
      setEditing(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : t.dashboard.dossier.saveError);
    } finally {
      setSaving(false);
    }
  };

  // All interrogations matching the selected person (by non-empty ID or normalized name)
  const relatedInterrogations = selectedCase
    ? interrogations.filter((item) => {
        const selId = selectedCase.subjectIdentifier.trim().toLowerCase();
        const itemId = item.subjectIdentifier.trim().toLowerCase();
        if (selId && itemId && selId === itemId) return true;
        return (
          item.subjectFullName.trim().toLowerCase() ===
          selectedCase.subjectFullName.trim().toLowerCase()
        );
      })
    : [];

  const convictionsNum = selectedCase?.subjectProfile?.convictionCount ?? 0;
  const roles: SubjectRole[] = ['applicant', 'victim', 'suspect', 'witness', 'attestant'];

  return (
    <div className="space-y-6">
      {/* Top 4-Column Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-[#1D2436]">
        <div className="p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.totalCases}
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {totalCases}
            </div>
          </div>
          <FolderOpen className="w-5 h-5 text-slate-400 shrink-0" />
        </div>

        <div className="p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.activeOrDraft}
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
              {activeOrDraft}
            </div>
          </div>
          <Clock className="w-5 h-5 text-blue-500 shrink-0" />
        </div>

        <div className="p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.recordedAudio}
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {totalAudio}
            </div>
          </div>
          <FileAudio className="w-5 h-5 text-slate-400 shrink-0" />
        </div>

        <div className="p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.dashboard.approvedProtocols}
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {approvedCount}
            </div>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
        </div>
      </div>

      {/* Questioned Persons List (Full Name + Passport / ID Number) */}
      <section className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436] flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {t.dashboard.subjectListTitle}
          </h2>
          <span className="font-mono text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
            {totalCases}
          </span>
        </div>

        {interrogations.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.dashboard.emptyTitle}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t.dashboard.emptySubtitle}
            </p>
            <button
              type="button"
              onClick={onStartNew}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{t.topBar.startInterrogation}</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436] text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6 w-16">{t.dashboard.colIndex}</th>
                  <th className="py-3 px-6">{t.dashboard.colFullName}</th>
                  <th className="py-3 px-6">{t.dashboard.colPassportId}</th>
                  <th className="py-3 px-6 text-right">{t.dashboard.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#1D2436] text-sm">
                {interrogations.map((c, index) => (
                  <tr
                    key={c.id}
                    onClick={() => openPersonModal(c.id)}
                    className="hover:bg-slate-50 dark:hover:bg-[#121826] transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-6 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {index + 1}
                    </td>
                    <td className="py-3.5 px-6">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openPersonModal(c.id);
                        }}
                        className="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors text-left cursor-pointer"
                      >
                        <span>{c.subjectFullName}</span>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 shrink-0" />
                      </button>
                    </td>
                    <td className="py-3.5 px-6 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {c.subjectIdentifier || '—'}
                    </td>
                    <td className="py-3.5 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openPersonModal(c.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#06080E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#121826] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>{t.dashboard.dossier.viewDetailsHint}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCase(c.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 dark:hover:bg-blue-600/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>{t.history.openStudio}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenProtocol(c.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#06080E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#121826] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
          </div>
        )}
      </section>

      {/* Person Full Dossier Modal */}
      {selectedCase && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => {
            setEditing(false);
            setSelectedCaseId(null);
          }}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="person-dossier-title"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50/80 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436] flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <h3
                  id="person-dossier-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white truncate"
                >
                  {selectedCase.subjectFullName}
                </h3>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                  <span className="font-mono tabular-nums">
                    {t.dashboard.dossier.passportId}: {selectedCase.subjectIdentifier || '—'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t.studio.roles[selectedCase.subjectRole] ?? selectedCase.subjectRole}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{selectedCase.caseNumber}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!editing && (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#06080E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#121826] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t.dashboard.dossier.editBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setSelectedCaseId(null);
                  }}
                  aria-label={t.dashboard.dossier.closeBtn}
                  className="p-2 rounded-lg border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#06080E] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#121826] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {saveError && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-xs text-red-700 dark:text-red-300">
                  {saveError}
                </div>
              )}

              {editing ? (
                <form onSubmit={handleSaveDossier} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.fullName} *
                      </label>
                      <input
                        type="text"
                        required
                        value={editFullName}
                        onChange={(e) => setEditFullName(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.passportId}
                      </label>
                      <input
                        type="text"
                        value={editIdentifier}
                        onChange={(e) => setEditIdentifier(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.proceduralRole}
                      </label>
                      <select
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value as SubjectRole)}
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {t.studio.roles[r]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.convictionCount}
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={999}
                        value={editConvictionCount}
                        onChange={(e) => setEditConvictionCount(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.birthDate}
                      </label>
                      <input
                        type="text"
                        value={editBirthDate}
                        onChange={(e) => setEditBirthDate(e.target.value)}
                        placeholder="14.05.1991"
                        className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.phone}
                      </label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.address}
                      </label>
                      <input
                        type="text"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.citizenship}
                      </label>
                      <input
                        type="text"
                        value={editCitizenship}
                        onChange={(e) => setEditCitizenship(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.occupation}
                      </label>
                      <input
                        type="text"
                        value={editOccupation}
                        onChange={(e) => setEditOccupation(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.maritalStatus}
                      </label>
                      <input
                        type="text"
                        value={editMaritalStatus}
                        onChange={(e) => setEditMaritalStatus(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.dashboard.dossier.convictionHistory}
                    </label>
                    <textarea
                      rows={2}
                      value={editConvictionHistory}
                      onChange={(e) => setEditConvictionHistory(e.target.value)}
                      placeholder={t.dashboard.dossier.convictionHistoryPlaceholder}
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.previousOffenses}
                      </label>
                      <textarea
                        rows={2}
                        value={editPreviousOffenses}
                        onChange={(e) => setEditPreviousOffenses(e.target.value)}
                        placeholder={t.dashboard.dossier.previousOffensesPlaceholder}
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.dashboard.dossier.additionalNotes}
                      </label>
                      <textarea
                        rows={2}
                        value={editAdditionalNotes}
                        onChange={(e) => setEditAdditionalNotes(e.target.value)}
                        placeholder={t.dashboard.dossier.additionalNotesPlaceholder}
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-[#1D2436]">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="px-4 py-2 text-xs font-semibold border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#06080E] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#121826] rounded-lg transition-colors cursor-pointer"
                    >
                      {t.dashboard.dossier.cancelBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{saving ? '…' : t.dashboard.dossier.saveBtn}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* Criminal Record & Prior Convictions Section */}
                  <div className="rounded-xl border border-slate-200 dark:border-[#1D2436] bg-slate-50/60 dark:bg-[#06080E] p-5 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <Scale className="w-4 h-4 text-blue-500 shrink-0" />
                        <span>{t.dashboard.dossier.legalSection}</span>
                      </div>
                      <span
                        className={`font-mono text-xs font-bold tabular-nums ${
                          convictionsNum > 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {convictionsNum === 0
                          ? t.dashboard.dossier.convictionNone
                          : `${convictionsNum} ${t.dashboard.dossier.convictionTimesSuffix}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-200 dark:border-[#1D2436]">
                      <div>
                        <div className="text-slate-500 dark:text-slate-400 mb-1">
                          {t.dashboard.dossier.convictionHistory}
                        </div>
                        <div className="text-slate-900 dark:text-slate-100 leading-relaxed">
                          {selectedCase.subjectProfile?.convictionHistory || t.dashboard.dossier.notSpecified}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500 dark:text-slate-400 mb-1">
                          {t.dashboard.dossier.previousOffenses}
                        </div>
                        <div className="text-slate-900 dark:text-slate-100 leading-relaxed">
                          {selectedCase.subjectProfile?.previousOffenses || t.dashboard.dossier.notSpecified}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Personal Background Details */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t.dashboard.dossier.personalSection}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs border border-slate-200 dark:border-[#1D2436] rounded-xl p-5 bg-white dark:bg-[#080A12]">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">
                          {t.dashboard.dossier.birthDate}
                        </span>
                        <span className="mt-0.5 font-mono font-medium text-slate-900 dark:text-white block">
                          {selectedCase.subjectProfile?.birthDate || t.dashboard.dossier.notSpecified}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">
                          {t.dashboard.dossier.phone}
                        </span>
                        <span className="mt-0.5 font-mono font-medium text-slate-900 dark:text-white block">
                          {selectedCase.subjectPhone || t.dashboard.dossier.notSpecified}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">
                          {t.dashboard.dossier.citizenship}
                        </span>
                        <span className="mt-0.5 font-medium text-slate-900 dark:text-white block">
                          {selectedCase.subjectProfile?.citizenship || t.dashboard.dossier.notSpecified}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">
                          {t.dashboard.dossier.maritalStatus}
                        </span>
                        <span className="mt-0.5 font-medium text-slate-900 dark:text-white block">
                          {selectedCase.subjectProfile?.maritalStatus || t.dashboard.dossier.notSpecified}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">
                          {t.dashboard.dossier.occupation}
                        </span>
                        <span className="mt-0.5 font-medium text-slate-900 dark:text-white block">
                          {selectedCase.subjectProfile?.occupation || t.dashboard.dossier.notSpecified}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">
                          {t.dashboard.dossier.address}
                        </span>
                        <span className="mt-0.5 font-medium text-slate-900 dark:text-white block">
                          {selectedCase.subjectAddress || t.dashboard.dossier.notSpecified}
                        </span>
                      </div>
                      <div className="sm:col-span-2 pt-2 border-t border-slate-200 dark:border-[#1D2436]">
                        <span className="text-slate-500 dark:text-slate-400 block">
                          {t.dashboard.dossier.additionalNotes}
                        </span>
                        <span className="mt-0.5 font-medium text-slate-900 dark:text-white block leading-relaxed">
                          {selectedCase.subjectProfile?.additionalNotes || t.dashboard.dossier.notSpecified}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* All Interrogations for this Person */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t.dashboard.dossier.interrogationsSection}
                      </h4>
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {relatedInterrogations.length}
                      </span>
                    </div>
                    <div className="border border-slate-200 dark:border-[#1D2436] rounded-xl divide-y divide-slate-200 dark:divide-[#1D2436] overflow-hidden bg-white dark:bg-[#080A12]">
                      {relatedInterrogations.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-blue-600 dark:text-blue-400">
                                {item.caseNumber}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{t.studio.roles[item.subjectRole] ?? item.subjectRole}</span>
                              <span aria-hidden="true">·</span>
                              <span>{t.statusLabels[item.status]}</span>
                            </div>
                            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                              <span>{item.investigatorName}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{item.protocol.interrogationDate}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{formatDuration(item.durationSec)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {t.dashboard.dossier.qaCount}: {item.utterances.length}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {t.dashboard.dossier.audioCount}: {item.audioRecords.length}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCaseId(null);
                                onOpenCase(item.id);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 dark:hover:bg-blue-600/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Mic className="w-3.5 h-3.5" />
                              <span>{t.history.openStudio}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCaseId(null);
                                onOpenProtocol(item.id);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-[#1D2436] bg-white dark:bg-[#06080E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#121826] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>{t.history.openProtocol}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
