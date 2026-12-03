import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Pause,
  Play,
  Square,
  Upload,
  Sparkles,
  FileText,
  Edit3,
  Check,
  X,
  Copy,
  AlertTriangle,
  Volume2,
  Clock,
  ShieldCheck,
  Send,
  History,
  ChevronDown,
  ChevronUp,
  Download,
  Lightbulb,
  RefreshCw,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  addManualUtterance,
  analyzeInterrogation,
  createInterrogation,
  editUtterance,
  fetchAuthorizedBlob,
  fetchLiveAdvice,
  transcribeAudioBlob,
  updateInterrogationState,
  uploadImmutableAudio,
} from '../lib/api';
import { enqueueOfflineAudio } from '../lib/offlineAudioQueue';
import {
  AudioInterruption,
  InterrogationCase,
  SpeakerRole,
  SpeechLanguage,
  SubjectRole,
  UiLanguage,
  Utterance,
} from '../types';

interface InterrogationStudioProps {
  uiLang: UiLanguage;
  activeCase: InterrogationCase | null;
  onCaseUpdated: (updated: InterrogationCase) => void;
  onOpenDocuments: (caseId: string) => void;
  isOnline: boolean;
  onQueueChanged: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const InterrogationStudio: React.FC<InterrogationStudioProps> = ({
  uiLang,
  activeCase,
  onCaseUpdated,
  onOpenDocuments,
  isOnline,
  onQueueChanged,
}) => {
  const t = TRANSLATIONS[uiLang];

  // New Case Form State
  const [caseNumber, setCaseNumber] = useState('');
  const [subjectFullName, setSubjectFullName] = useState('');
  const [subjectRole, setSubjectRole] = useState<SubjectRole>('witness');
  const [subjectPhone, setSubjectPhone] = useState('');
  const [subjectIdentifier, setSubjectIdentifier] = useState('');
  const [subjectAddress, setSubjectAddress] = useState('');
  const [showOptionalProfile, setShowOptionalProfile] = useState(false);
  const [birthDate, setBirthDate] = useState('');
  const [citizenship, setCitizenship] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');
  const [occupation, setOccupation] = useState('');
  const [convictionCount, setConvictionCount] = useState('');
  const [convictionHistory, setConvictionHistory] = useState('');
  const [previousOffenses, setPreviousOffenses] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [speechLanguageMode, setSpeechLanguageMode] = useState<SpeechLanguage>('mixed');
  const [targetTranslationLanguage, setTargetTranslationLanguage] = useState<UiLanguage>(uiLang);
  const [creating, setCreating] = useState(false);

  // Studio UI State
  const [activeTab, setActiveTab] = useState<'transcript' | 'analysis' | 'audio'>('transcript');
  const [activeSpeaker, setActiveSpeaker] = useState<SpeakerRole>('subject');
  const [manualText, setManualText] = useState('');
  const [sendingManual, setSendingManual] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [liveAdviceLoading, setLiveAdviceLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [noticeBanner, setNoticeBanner] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Recording State
  const [recState, setRecState] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [lowQualityAlert, setLowQualityAlert] = useState(false);
  const [interruptions, setInterruptions] = useState<AudioInterruption[]>([]);

  // Inline Transcript Editing
  const [editingUttId, setEditingUttId] = useState<string | null>(null);
  const [editOrigText, setEditOrigText] = useState('');
  const [editTransText, setEditTransText] = useState('');
  const [editSpeaker, setEditSpeaker] = useState<SpeakerRole>('subject');
  const [editReason, setEditReason] = useState('');
  const [expandedRevId, setExpandedRevId] = useState<string | null>(null);

  // Synchronized Audio Playback
  const [selectedAudioId, setSelectedAudioId] = useState<string | null>(null);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const [currentPlaySec, setCurrentPlaySec] = useState<number>(0);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // MediaRecorder & WebAudio Refs
  const streamRef = useRef<MediaStream | null>(null);
  const masterRecorderRef = useRef<MediaRecorder | null>(null);
  const masterChunksRef = useRef<Blob[]>([]);
  const chunkRecorderRef = useRef<MediaRecorder | null>(null);
  const chunkTimerRef = useRef<number | null>(null);
  const elapsedTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const lowLevelTicksRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const activeSpeakerRef = useRef<SpeakerRole>(activeSpeaker);
  const isOnlineRef = useRef<boolean>(isOnline);
  const latestCaseRef = useRef<InterrogationCase | null>(activeCase);
  const liveAdviceBusyRef = useRef<boolean>(false);
  const pendingLiveAdviceRef = useRef<{ caseId: string; lang: UiLanguage } | null>(null);

  useEffect(() => {
    latestCaseRef.current = activeCase;
  }, [activeCase]);

  useEffect(() => {
    pendingLiveAdviceRef.current = null;
  }, [activeCase?.id]);

  useEffect(() => {
    activeSpeakerRef.current = activeSpeaker;
  }, [activeSpeaker]);

  useEffect(() => {
    isOnlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    elapsedRef.current = elapsedSec;
  }, [elapsedSec]);

  // Sync audio playback URL when case or audioRecords change
  useEffect(() => {
    if (!activeCase || activeCase.audioRecords.length === 0) {
      setSelectedAudioId(null);
      setAudioBlobUrl(null);
      return;
    }
    const targetId =
      selectedAudioId && activeCase.audioRecords.some((a) => a.id === selectedAudioId)
        ? selectedAudioId
        : activeCase.audioRecords[activeCase.audioRecords.length - 1].id;
    setSelectedAudioId(targetId);

    let revoked = false;
    let objectUrl: string | null = null;
    fetchAuthorizedBlob(`/api/audio/${targetId}/stream`)
      .then((blob) => {
        if (revoked) return;
        objectUrl = URL.createObjectURL(blob);
        setAudioBlobUrl(objectUrl);
      })
      .catch(() => {
        // ignore if audio stream temporarily unavailable
      });

    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [activeCase?.id, activeCase?.audioRecords.length, selectedAudioId]);

  // Cleanup recording resources on unmount
  useEffect(() => {
    return () => {
      cleanupAudioResources();
    };
  }, []);

  // Detect network loss during active recording
  useEffect(() => {
    if (!isOnline && recState === 'recording') {
      const event: AudioInterruption = {
        id: `int-${Date.now()}`,
        timestamp: new Date().toISOString(),
        elapsedSec: elapsedRef.current,
        type: 'network_drop',
        detail: t.studio.offlineCachedNotice,
      };
      setInterruptions((prev) => [...prev, event]);
      setNoticeBanner(t.studio.offlineCachedNotice);
    }
  }, [isOnline, recState, t.studio.offlineCachedNotice]);

  function cleanupAudioResources(): void {
    if (chunkTimerRef.current) {
      window.clearInterval(chunkTimerRef.current);
      chunkTimerRef.current = null;
    }
    if (elapsedTimerRef.current) {
      window.clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
  }

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setCreating(true);
    try {
      const parsedConvictions =
        convictionCount.trim() !== '' && Number.isFinite(Number(convictionCount))
          ? Math.max(0, Math.floor(Number(convictionCount)))
          : undefined;
      const hasProfileData =
        birthDate.trim() ||
        citizenship.trim() ||
        maritalStatus.trim() ||
        occupation.trim() ||
        parsedConvictions !== undefined ||
        convictionHistory.trim() ||
        previousOffenses.trim() ||
        additionalNotes.trim();

      const res = await createInterrogation({
        caseNumber,
        subjectFullName,
        subjectRole,
        subjectPhone,
        subjectIdentifier,
        subjectAddress,
        subjectProfile: hasProfileData
          ? {
              birthDate: birthDate.trim(),
              citizenship: citizenship.trim(),
              maritalStatus: maritalStatus.trim(),
              occupation: occupation.trim(),
              convictionCount: parsedConvictions,
              convictionHistory: convictionHistory.trim(),
              previousOffenses: previousOffenses.trim(),
              additionalNotes: additionalNotes.trim(),
            }
          : undefined,
        speechLanguageMode,
        targetTranslationLanguage,
      });
      onCaseUpdated(res.interrogation);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : t.errors.createCaseFailed);
    } finally {
      setCreating(false);
    }
  };

  async function triggerLiveAdvice(caseId: string, lang: UiLanguage): Promise<void> {
    if (!isOnlineRef.current) return;
    if (liveAdviceBusyRef.current) {
      pendingLiveAdviceRef.current = { caseId, lang };
      return;
    }
    liveAdviceBusyRef.current = true;
    setLiveAdviceLoading(true);
    try {
      const res = await fetchLiveAdvice(caseId, lang);
      if (res.liveAdvice) {
        const current = latestCaseRef.current;
        if (current && current.id === caseId) {
          const merged: InterrogationCase = { ...current, liveAdvice: res.liveAdvice };
          latestCaseRef.current = merged;
          onCaseUpdated(merged);
        } else {
          latestCaseRef.current = res.interrogation;
          onCaseUpdated(res.interrogation);
        }
      }
    } catch {
      // Do not interrupt active recording flow if live advice transiently fails
    } finally {
      liveAdviceBusyRef.current = false;
      const queued = pendingLiveAdviceRef.current;
      pendingLiveAdviceRef.current = null;
      if (queued && queued.caseId === latestCaseRef.current?.id) {
        void triggerLiveAdvice(queued.caseId, queued.lang);
      } else {
        setLiveAdviceLoading(false);
      }
    }
  }

  async function processChunkBlob(blob: Blob, offsetSec: number): Promise<void> {
    if (!activeCase || blob.size < 1200) return;
    if (!isOnlineRef.current) {
      await enqueueOfflineAudio({
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        interrogationId: activeCase.id,
        kind: 'transcribe',
        blob,
        mimeType: blob.type || 'audio/webm',
        durationSec: 10,
        baseOffsetSec: offsetSec,
        defaultSpeaker: activeSpeakerRef.current,
        targetLanguage: activeCase.targetTranslationLanguage,
        createdAt: new Date().toISOString(),
      });
      onQueueChanged();
      return;
    }

    setTranscribing(true);
    try {
      const res = await transcribeAudioBlob({
        interrogationId: activeCase.id,
        blob,
        defaultSpeaker: activeSpeakerRef.current,
        baseOffsetSec: offsetSec,
        targetLanguage: activeCase.targetTranslationLanguage,
      });
      latestCaseRef.current = res.interrogation;
      onCaseUpdated(res.interrogation);
      if (res.addedUtterances.length > 0) {
        void triggerLiveAdvice(activeCase.id, uiLang);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.errors.transcriptionFailed;
      setErrorBanner(msg);
    } finally {
      setTranscribing(false);
    }
  }

  function startSegmentCapture(stream: MediaStream, mimeType: string): void {
    const startSec = elapsedRef.current;
    const chunks: Blob[] = [];
    const segRec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    segRec.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    segRec.onstop = () => {
      if (chunks.length > 0) {
        const blob = new Blob(chunks, { type: mimeType || 'audio/webm' });
        void processChunkBlob(blob, startSec);
      }
    };
    chunkRecorderRef.current = segRec;
    segRec.start();
  }

  const handleStartRecording = async () => {
    if (!activeCase) return;
    setErrorBanner(null);
    setNoticeBanner(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.onended = () => {
          const evt: AudioInterruption = {
            id: `int-${Date.now()}`,
            timestamp: new Date().toISOString(),
            elapsedSec: elapsedRef.current,
            type: 'mic_disconnect',
            detail: t.studio.interruptionWarning,
          };
          setInterruptions((prev) => [...prev, evt]);
          setErrorBanner(t.studio.interruptionWarning);
        };
      }

      // Live Web Audio Analyser for microphone level & low-quality detection
      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const tickMeter = () => {
        analyser.getByteTimeDomainData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const v = (dataArray[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / dataArray.length);
        const pct = Math.min(100, Math.round(rms * 350));
        setMicLevel(pct);
        if (pct < 2) {
          lowLevelTicksRef.current += 1;
          if (lowLevelTicksRef.current > 240) {
            setLowQualityAlert(true);
          }
        } else {
          lowLevelTicksRef.current = 0;
          setLowQualityAlert(false);
        }
        rafRef.current = requestAnimationFrame(tickMeter);
      };
      rafRef.current = requestAnimationFrame(tickMeter);

      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';

      masterChunksRef.current = [];
      const masterRec = new MediaRecorder(stream, preferredMime ? { mimeType: preferredMime } : undefined);
      masterRec.ondataavailable = (ev) => {
        if (ev.data.size > 0) masterChunksRef.current.push(ev.data);
      };
      masterRecorderRef.current = masterRec;
      masterRec.start(1000);

      // Start rolling 10-second self-contained segments for live Gemini transcription & advice
      startSegmentCapture(stream, preferredMime);
      chunkTimerRef.current = window.setInterval(() => {
        if (chunkRecorderRef.current && chunkRecorderRef.current.state === 'recording') {
          chunkRecorderRef.current.stop();
          startSegmentCapture(stream, preferredMime);
        }
      }, 10000);

      elapsedTimerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);

      setRecState('recording');
      const res = await updateInterrogationState(activeCase.id, { status: 'recording' });
      onCaseUpdated(res.interrogation);
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? `${t.studio.micStatusError}: ${err.message}`
          : t.studio.micStatusError
      );
    }
  };

  const handlePauseRecording = async () => {
    if (!activeCase || recState !== 'recording') return;
    if (masterRecorderRef.current?.state === 'recording') {
      masterRecorderRef.current.pause();
    }
    if (chunkRecorderRef.current?.state === 'recording') {
      chunkRecorderRef.current.stop();
    }
    if (chunkTimerRef.current) {
      window.clearInterval(chunkTimerRef.current);
      chunkTimerRef.current = null;
    }
    if (elapsedTimerRef.current) {
      window.clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
    setInterruptions((prev) => [
      ...prev,
      {
        id: `int-${Date.now()}`,
        timestamp: new Date().toISOString(),
        elapsedSec: elapsedRef.current,
        type: 'manual_pause',
        detail: t.studio.pausedByInvestigator,
      },
    ]);
    setRecState('paused');
    const res = await updateInterrogationState(activeCase.id, {
      status: 'paused',
      durationSec: elapsedRef.current,
    });
    onCaseUpdated(res.interrogation);
  };

  const handleResumeRecording = async () => {
    if (!activeCase || recState !== 'paused' || !streamRef.current) return;
    if (masterRecorderRef.current?.state === 'paused') {
      masterRecorderRef.current.resume();
    }
    const mimeType = masterRecorderRef.current?.mimeType || 'audio/webm';
    startSegmentCapture(streamRef.current, mimeType);
    chunkTimerRef.current = window.setInterval(() => {
      if (chunkRecorderRef.current && chunkRecorderRef.current.state === 'recording' && streamRef.current) {
        chunkRecorderRef.current.stop();
        startSegmentCapture(streamRef.current, mimeType);
      }
    }, 10000);
    elapsedTimerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    setRecState('recording');
    const res = await updateInterrogationState(activeCase.id, { status: 'recording' });
    onCaseUpdated(res.interrogation);
  };

  const handleEndRecording = async () => {
    if (!activeCase || recState === 'idle') return;
    const finalDuration = Math.max(1, elapsedRef.current);

    if (chunkRecorderRef.current && chunkRecorderRef.current.state === 'recording') {
      chunkRecorderRef.current.stop();
    }

    const master = masterRecorderRef.current;
    const finalizeUpload = async () => {
      const mimeType = master?.mimeType || 'audio/webm';
      const fullBlob = new Blob(masterChunksRef.current, { type: mimeType });
      cleanupAudioResources();
      setRecState('idle');
      setMicLevel(0);

      if (fullBlob.size > 0) {
        if (!isOnlineRef.current) {
          await enqueueOfflineAudio({
            id: `arch-${Date.now()}`,
            interrogationId: activeCase.id,
            kind: 'archive',
            blob: fullBlob,
            mimeType,
            durationSec: finalDuration,
            interruptionsJson: JSON.stringify(interruptions),
            createdAt: new Date().toISOString(),
          });
          onQueueChanged();
          setNoticeBanner(t.studio.offlineCachedNotice);
        } else {
          const uploaded = await uploadImmutableAudio({
            interrogationId: activeCase.id,
            blob: fullBlob,
            durationSec: finalDuration,
            interruptionsJson: JSON.stringify(interruptions),
          });
          onCaseUpdated(uploaded.interrogation);
        }
      }

      if (isOnlineRef.current) {
        const res = await updateInterrogationState(activeCase.id, {
          status: 'completed',
          durationSec: finalDuration,
          endedAt: new Date().toISOString(),
        });
        onCaseUpdated(res.interrogation);
      }
    };

    if (master && master.state !== 'inactive') {
      master.onstop = () => {
        void finalizeUpload();
      };
      master.stop();
    } else {
      await finalizeUpload();
    }
  };

  const handleUploadAudioFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeCase) return;
    e.target.value = '';
    setErrorBanner(null);
    setTranscribing(true);
    try {
      const uploaded = await uploadImmutableAudio({
        interrogationId: activeCase.id,
        blob: file,
        durationSec: activeCase.durationSec || 0,
        interruptionsJson: JSON.stringify([]),
      });
      onCaseUpdated(uploaded.interrogation);

      const transcribed = await transcribeAudioBlob({
        interrogationId: activeCase.id,
        blob: file,
        defaultSpeaker: activeSpeaker,
        baseOffsetSec: 0,
        targetLanguage: activeCase.targetTranslationLanguage,
      });
      latestCaseRef.current = transcribed.interrogation;
      onCaseUpdated(transcribed.interrogation);
      if (transcribed.addedUtterances.length > 0) {
        void triggerLiveAdvice(activeCase.id, uiLang);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : t.errors.audioUploadFailed);
    } finally {
      setTranscribing(false);
    }
  };

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !manualText.trim()) return;
    setErrorBanner(null);
    setSendingManual(true);
    try {
      const res = await addManualUtterance({
        interrogationId: activeCase.id,
        speaker: activeSpeaker,
        text: manualText.trim(),
        startTimeSec: recState !== 'idle' ? elapsedRef.current : activeCase.durationSec,
        targetLanguage: activeCase.targetTranslationLanguage,
      });
      latestCaseRef.current = res.interrogation;
      onCaseUpdated(res.interrogation);
      setManualText('');
      void triggerLiveAdvice(activeCase.id, uiLang);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : t.errors.translateStatementFailed);
    } finally {
      setSendingManual(false);
    }
  };

  const handleStartEdit = (utt: Utterance) => {
    setEditingUttId(utt.id);
    setEditOrigText(utt.originalText);
    setEditTransText(utt.translatedText);
    setEditSpeaker(utt.speaker);
    setEditReason('');
  };

  const handleSaveEdit = async (uttId: string) => {
    if (!activeCase) return;
    setErrorBanner(null);
    try {
      const res = await editUtterance({
        interrogationId: activeCase.id,
        uttId,
        originalText: editOrigText,
        translatedText: editTransText,
        speaker: editSpeaker,
        reason: editReason,
      });
      onCaseUpdated(res.interrogation);
      setEditingUttId(null);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : t.errors.saveEditFailed);
    }
  };

  const handleRunAnalysis = async () => {
    if (!activeCase) return;
    setErrorBanner(null);
    setAnalyzing(true);
    setActiveTab('analysis');
    try {
      const res = await analyzeInterrogation(activeCase.id, uiLang);
      onCaseUpdated(res.interrogation);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : t.errors.analysisFailed);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleJumpToTime = (sec: number) => {
    if (!audioElRef.current) return;
    audioElRef.current.currentTime = Math.max(0, sec);
    void audioElRef.current.play().catch(() => {});
  };

  const handleCopyQuestion = async (q: string, key: string) => {
    try {
      await navigator.clipboard.writeText(q);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPdf = async () => {
    if (!activeCase) return;
    setErrorBanner(null);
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
      setErrorBanner(err instanceof Error ? err.message : t.errors.pdfExportFailed);
    } finally {
      setDownloadingPdf(false);
    }
  };

  // --- VIEW 1: NEW INTERROGATION FORM ---
  if (!activeCase) {
    const roles: SubjectRole[] = ['applicant', 'victim', 'suspect', 'witness', 'attestant'];

    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
          <div className="px-6 sm:px-8 py-5 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436]">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t.studio.newCaseTitle}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {t.studio.newCaseSubtitle}
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {errorBanner && (
              <div className="mb-5 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-sm text-red-700 dark:text-red-300">
                {errorBanner}
              </div>
            )}

            <form onSubmit={handleCreateCase} className="space-y-7">
              {/* Step 1: Case Info */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {t.studio.formSteps.caseInfo}
                  </h2>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.studio.caseNumber} *
                  </label>
                  <input
                    type="text"
                    required
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    placeholder={t.studio.caseNumberPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Step 2: Subject Info & Clickable 5 Procedural Roles */}
              <div className="space-y-4 pt-6 border-t border-slate-200 dark:border-[#1D2436]">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {t.studio.formSteps.subjectInfo}
                  </h2>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {t.studio.subjectRole} *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" role="radiogroup" aria-label={t.studio.subjectRole}>
                    {roles.map((r) => {
                      const selected = subjectRole === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setSubjectRole(r)}
                          className={`px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors text-center cursor-pointer ${
                            selected
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-slate-50 dark:bg-[#06080E] border-slate-300 dark:border-[#242D42] text-slate-700 dark:text-slate-300 hover:border-blue-500 dark:hover:border-blue-500'
                          }`}
                        >
                          {t.studio.roles[r]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.studio.subjectFullName} *
                    </label>
                    <input
                      type="text"
                      required
                      value={subjectFullName}
                      onChange={(e) => setSubjectFullName(e.target.value)}
                      placeholder={t.studio.subjectFullNamePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.studio.subjectPhone}
                    </label>
                    <input
                      type="tel"
                      value={subjectPhone}
                      onChange={(e) => setSubjectPhone(e.target.value)}
                      placeholder={t.studio.subjectPhonePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.studio.subjectIdentifier}
                    </label>
                    <input
                      type="text"
                      value={subjectIdentifier}
                      onChange={(e) => setSubjectIdentifier(e.target.value)}
                      placeholder={t.studio.subjectIdentifierPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.studio.subjectAddress}
                    </label>
                    <input
                      type="text"
                      value={subjectAddress}
                      onChange={(e) => setSubjectAddress(e.target.value)}
                      placeholder={t.studio.subjectAddressPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Collapsible Optional Background & Conviction Info */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowOptionalProfile((prev) => !prev)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    {showOptionalProfile ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    <span>{t.dashboard.dossier.optionalProfileToggle}</span>
                  </button>

                  {showOptionalProfile && (
                    <div className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436] space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            {t.dashboard.dossier.birthDate}
                          </label>
                          <input
                            type="text"
                            value={birthDate}
                            onChange={(e) => setBirthDate(e.target.value)}
                            placeholder="14.05.1991"
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#0C0F18] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            {t.dashboard.dossier.convictionCount}
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={999}
                            value={convictionCount}
                            onChange={(e) => setConvictionCount(e.target.value)}
                            placeholder="0"
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#0C0F18] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            {t.dashboard.dossier.citizenship}
                          </label>
                          <input
                            type="text"
                            value={citizenship}
                            onChange={(e) => setCitizenship(e.target.value)}
                            placeholder="O‘zbekiston Respublikasi"
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#0C0F18] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            {t.dashboard.dossier.occupation}
                          </label>
                          <input
                            type="text"
                            value={occupation}
                            onChange={(e) => setOccupation(e.target.value)}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#0C0F18] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            {t.dashboard.dossier.maritalStatus}
                          </label>
                          <input
                            type="text"
                            value={maritalStatus}
                            onChange={(e) => setMaritalStatus(e.target.value)}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#0C0F18] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          {t.dashboard.dossier.convictionHistory}
                        </label>
                        <textarea
                          rows={2}
                          value={convictionHistory}
                          onChange={(e) => setConvictionHistory(e.target.value)}
                          placeholder={t.dashboard.dossier.convictionHistoryPlaceholder}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#0C0F18] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            {t.dashboard.dossier.previousOffenses}
                          </label>
                          <textarea
                            rows={2}
                            value={previousOffenses}
                            onChange={(e) => setPreviousOffenses(e.target.value)}
                            placeholder={t.dashboard.dossier.previousOffensesPlaceholder}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#0C0F18] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            {t.dashboard.dossier.additionalNotes}
                          </label>
                          <textarea
                            rows={2}
                            value={additionalNotes}
                            onChange={(e) => setAdditionalNotes(e.target.value)}
                            placeholder={t.dashboard.dossier.additionalNotesPlaceholder}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#0C0F18] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Step 3: Speech & Translation Language Settings */}
              <div className="space-y-4 pt-6 border-t border-slate-200 dark:border-[#1D2436]">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {t.studio.formSteps.languageInfo}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.studio.speechLanguageMode}
                    </label>
                    <select
                      value={speechLanguageMode}
                      onChange={(e) => setSpeechLanguageMode(e.target.value as SpeechLanguage)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="mixed">{t.studio.speechModes.mixed}</option>
                      <option value="uz">{t.studio.speechModes.uz}</option>
                      <option value="ru">{t.studio.speechModes.ru}</option>
                      <option value="en">{t.studio.speechModes.en}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.studio.targetTranslationLanguage}
                    </label>
                    <select
                      value={targetTranslationLanguage}
                      onChange={(e) => setTargetTranslationLanguage(e.target.value as UiLanguage)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="uz">{t.studio.shortLangs.uz}</option>
                      <option value="ru">{t.studio.shortLangs.ru}</option>
                      <option value="en">{t.studio.shortLangs.en}</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {t.studio.createAndOpenBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // --- VIEW 2: ACTIVE INTERROGATION STUDIO ---
  const displayDuration = recState !== 'idle' ? elapsedSec : activeCase.durationSec;
  const vuHeights = ['h-1.5', 'h-2', 'h-2.5', 'h-3', 'h-3.5', 'h-4', 'h-3.5', 'h-4', 'h-3', 'h-4', 'h-4', 'h-4'];

  return (
    <div className="space-y-5">
      {/* Case Header & Hardware Audio Console Bar */}
      <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl p-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
              <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                {activeCase.caseNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.studio.roles[activeCase.subjectRole] ?? activeCase.subjectRole}</span>
              {activeCase.subjectPhone && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{activeCase.subjectPhone}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{t.statusLabels[activeCase.status]}</span>
            </div>
            <h1 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white truncate">
              {activeCase.subjectFullName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Hardware Timer & 12-Bar Segmented VU Meter */}
            <div className="flex items-center gap-3 px-3.5 py-2 bg-slate-100 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436] rounded-lg">
              {recState === 'recording' && (
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse shrink-0" aria-hidden="true" />
              )}
              <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatDuration(displayDuration)}
              </span>
              <div className="flex items-end gap-0.5 h-4" title={t.studio.micStatusReady}>
                {vuHeights.map((hClass, idx) => {
                  const threshold = ((idx + 1) / vuHeights.length) * 100;
                  const active = micLevel >= threshold;
                  const activeColor =
                    idx >= 10 ? 'bg-red-500' : idx >= 7 ? 'bg-amber-400' : 'bg-emerald-500';
                  return (
                    <span
                      key={idx}
                      className={`w-1 rounded-[1px] ${hClass} transition-colors ${
                        active ? activeColor : 'bg-slate-300 dark:bg-[#1D2436]'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-300 hidden sm:inline whitespace-nowrap">
                {recState === 'recording'
                  ? t.studio.micStatusRecording
                  : recState === 'paused'
                    ? t.studio.micStatusPaused
                    : t.studio.micStatusReady}
              </span>
            </div>

            {recState === 'idle' && (
              <button
                type="button"
                onClick={handleStartRecording}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                <span>{t.studio.startRecordingBtn}</span>
              </button>
            )}

            {recState === 'recording' && (
              <button
                type="button"
                onClick={handlePauseRecording}
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                <span>{t.studio.pauseRecordingBtn}</span>
              </button>
            )}

            {recState === 'paused' && (
              <button
                type="button"
                onClick={handleResumeRecording}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>{t.studio.resumeRecordingBtn}</span>
              </button>
            )}

            {recState !== 'idle' && (
              <button
                type="button"
                onClick={handleEndRecording}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                <span>{t.studio.endRecordingBtn}</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleUploadAudioFile}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={transcribing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 dark:border-[#1D2436] bg-white dark:bg-[#06080E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#121826] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t.studio.uploadAudioBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleRunAnalysis}
              disabled={analyzing || activeCase.utterances.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.studio.runAnalysisBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadingPdf ? t.studio.convertingPdf : t.studio.convertPdfBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDocuments(activeCase.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 dark:border-[#1D2436] bg-white dark:bg-[#06080E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#121826] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t.studio.openDocumentBtn}</span>
            </button>
          </div>
        </div>

        {/* Alerts & Progress Strips */}
        {lowQualityAlert && (
          <div className="mt-3 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{t.studio.lowQualityWarning}</span>
          </div>
        )}
        {noticeBanner && (
          <div className="mt-3 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{noticeBanner}</span>
          </div>
        )}
        {errorBanner && (
          <div className="mt-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/70 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
            <span>{errorBanner}</span>
            <button type="button" onClick={() => setErrorBanner(null)} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {(transcribing || analyzing) && (
          <div className="mt-3 p-2.5 rounded-lg bg-blue-50 dark:bg-blue-600/15 border border-blue-200 dark:border-blue-500/40 text-xs font-medium text-blue-800 dark:text-blue-300">
            {transcribing ? t.studio.transcribingStatus : t.studio.analyzingStatus}
          </div>
        )}
      </div>

      {/* Synchronized Original Audio Comparison Bar */}
      {audioBlobUrl && (
        <div className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="font-semibold text-slate-900 dark:text-white">{t.studio.audioPlayerTitle}</span>
            {activeCase.audioRecords.length > 1 && (
              <select
                value={selectedAudioId ?? ''}
                onChange={(e) => setSelectedAudioId(e.target.value)}
                className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E]"
              >
                {activeCase.audioRecords.map((a, idx) => (
                  <option key={a.id} value={a.id}>
                    {t.studio.audioTakeLabel} #{idx + 1} · {formatDuration(a.durationSec)}
                  </option>
                ))}
              </select>
            )}
          </div>
          <audio
            ref={audioElRef}
            controls
            src={audioBlobUrl}
            onTimeUpdate={(e) => setCurrentPlaySec(Math.floor(e.currentTarget.currentTime))}
            className="w-full sm:w-96 h-9"
          />
        </div>
      )}

      {/* Mobile Section Tabs */}
      <div className="flex lg:hidden items-center gap-1 p-1 bg-slate-200/70 dark:bg-[#080A12] border border-slate-200 dark:border-[#1D2436] rounded-lg">
        {(['transcript', 'analysis', 'audio'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
              activeTab === tab
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.studio.tabs[tab]}
          </button>
        ))}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center: Live AI Advisor + Transcript & Speaker Control (7 cols) */}
        <div
          className={`lg:col-span-7 space-y-5 ${
            activeTab !== 'transcript' ? 'hidden lg:block' : ''
          }`}
        >
          {/* Live AI Follow-Up Advisor (automatically updates during audio recording) */}
          <section className="bg-white dark:bg-[#0C0F18] border border-blue-200 dark:border-blue-500/35 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 bg-blue-50/70 dark:bg-[#0A1020] border-b border-blue-200/80 dark:border-[#1D2436] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Lightbulb className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {t.studio.liveAdviceTitle}
                </h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {liveAdviceLoading && (
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400 animate-pulse">
                    {t.studio.liveAdviceUpdating}
                  </span>
                )}
                {activeCase.liveAdvice?.updatedAt && !liveAdviceLoading && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {new Date(activeCase.liveAdvice.updatedAt).toLocaleTimeString(t.locale)}
                  </span>
                )}
                {activeCase.utterances.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void triggerLiveAdvice(activeCase.id, uiLang)}
                    disabled={liveAdviceLoading}
                    title={t.studio.liveAdviceTitle}
                    className="p-1.5 rounded-md border border-slate-200 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-40 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${liveAdviceLoading ? 'animate-spin' : ''}`} />
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 sm:p-5">
              {activeCase.liveAdvice && activeCase.liveAdvice.suggestions.length > 0 ? (
                <div className="space-y-3">
                  {activeCase.liveAdvice.focusSummary && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeCase.liveAdvice.focusSummary}
                    </p>
                  )}
                  <div className="divide-y divide-slate-200 dark:divide-[#1D2436] border-t border-slate-200 dark:border-[#1D2436]">
                    {activeCase.liveAdvice.suggestions.map((item, idx) => (
                      <div key={item.id} className="pt-3 pb-2.5 first:pt-3 last:pb-0 flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div
                            className={`text-[11px] font-semibold ${
                              item.priority === 'high'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-blue-600 dark:text-blue-400'
                            }`}
                          >
                            {t.studio.liveAdviceAskLabel}
                          </div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white leading-snug">
                            “{item.question}”
                          </p>
                          {item.reason && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                              {item.reason}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyQuestion(item.question, `live-${idx}`)}
                          className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline pt-0.5 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedKey === `live-${idx}` ? t.studio.copied : t.studio.copyQuestion}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {liveAdviceLoading ? t.studio.liveAdviceUpdating : t.studio.liveAdviceEmpty}
                </p>
              )}
            </div>
          </section>

          <section className="bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden">
            <div className="px-5 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436] flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {t.studio.transcriptTitle}
              </h2>

            {/* Active Speaker Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.studio.speakerLabel}:</span>
              <div className="flex items-center p-0.5 bg-slate-100 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436] rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveSpeaker('investigator')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeSpeaker === 'investigator'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.studio.speakerInvestigator}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSpeaker('subject')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeSpeaker === 'subject'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.studio.speakerSubject}
                </button>
              </div>
            </div>
          </div>

          {/* Utterances Stream */}
          <div className="divide-y divide-slate-200 dark:divide-[#1D2436] max-h-[620px] overflow-y-auto">
            {activeCase.utterances.length === 0 ? (
              <div className="p-6 sm:p-8 space-y-5">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {t.studio.transcriptEmpty}
                </p>
                <ol className="space-y-3">
                  {t.studio.emptyGuideSteps.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-[#06080E] border border-slate-200 dark:border-[#1D2436]"
                    >
                      <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-0.5">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              activeCase.utterances.map((u) => {
                const isPlayingMatch =
                  audioBlobUrl && Math.abs(currentPlaySec - u.startTimeSec) <= 3;
                const isEditing = editingUttId === u.id;
                const showRev = expandedRevId === u.id;

                return (
                  <div
                    key={u.id}
                    className={`p-5 transition-colors ${
                      isPlayingMatch ? 'bg-blue-50/70 dark:bg-[#101420]' : ''
                    }`}
                  >
                    {/* Utterance Metadata Line */}
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="text-xs flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-semibold ${
                            u.speaker === 'investigator'
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {u.speaker === 'investigator'
                            ? t.studio.speakerInvestigator
                            : t.studio.speakerSubject}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {u.timestampLabel}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-slate-600 dark:text-slate-300">
                          {t.studio.shortLangs[u.detectedLanguage]} → {t.studio.shortLangs[u.targetLanguage]}
                        </span>
                        {u.hasUnclearWords && (
                          <>
                            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-amber-700 dark:text-amber-400 font-medium">
                              {t.studio.unclearBadge}
                            </span>
                          </>
                        )}
                        {u.edited && (
                          <>
                            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-500 dark:text-slate-400 italic">
                              {t.studio.editedBadge}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {audioBlobUrl && (
                          <button
                            type="button"
                            onClick={() => handleJumpToTime(u.startTimeSec)}
                            title={t.studio.playFromHere}
                            className="p-1 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {u.revisions.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setExpandedRevId(showRev ? null : u.id)}
                            title={t.studio.revisionHistory}
                            className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => handleStartEdit(u)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>{t.studio.editBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Content or Inline Editor */}
                    {isEditing ? (
                      <div className="space-y-3 mt-2 pt-3 border-t border-slate-200 dark:border-[#1D2436]">
                        <div className="flex items-center gap-3">
                          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            {t.studio.speakerLabel}:
                          </label>
                          <select
                            value={editSpeaker}
                            onChange={(e) => setEditSpeaker(e.target.value as SpeakerRole)}
                            className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E]"
                          >
                            <option value="investigator">{t.studio.speakerInvestigator}</option>
                            <option value="subject">{t.studio.speakerSubject}</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            {t.studio.originalLabel} ({t.studio.shortLangs[u.detectedLanguage]})
                          </label>
                          <textarea
                            rows={2}
                            value={editOrigText}
                            onChange={(e) => setEditOrigText(e.target.value)}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            {t.studio.translationLabel} ({t.studio.shortLangs[u.targetLanguage]})
                          </label>
                          <textarea
                            rows={2}
                            value={editTransText}
                            onChange={(e) => setEditTransText(e.target.value)}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E]"
                          />
                        </div>
                        <input
                          type="text"
                          value={editReason}
                          onChange={(e) => setEditReason(e.target.value)}
                          placeholder={t.studio.editReasonPlaceholder}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E]"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(u.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.studio.saveEditBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingUttId(null)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 dark:border-[#242D42] text-xs font-medium rounded-lg cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>{t.studio.cancelBtn}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1">
                            {t.studio.originalLabel}
                          </div>
                          <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                            {u.originalText}
                          </p>
                        </div>
                        <div>
                          <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1">
                            {t.studio.translationLabel}
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {u.translatedText}
                          </p>
                        </div>
                      </div>
                    )}

                    {showRev && u.revisions.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-[#1D2436] space-y-2">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {t.studio.revisionHistory}
                        </div>
                        {u.revisions.map((rev) => (
                          <div key={rev.id} className="text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono">{new Date(rev.editedAt).toLocaleString(t.locale)}</span> ·{' '}
                            {rev.editedByName} — {rev.previousOriginalText}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Statement Input */}
          <form
            onSubmit={handleManualAdd}
            className="p-4 bg-slate-50/50 dark:bg-[#080A12] border-t border-slate-200 dark:border-[#1D2436] flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder={t.studio.manualEntryPlaceholder}
              className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-[#242D42] bg-white dark:bg-[#06080E] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={sendingManual || !manualText.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t.studio.sendStatementBtn}</span>
            </button>
          </form>
          </section>
        </div>

        {/* Right Column: AI Analysis & Audio Integrity Logs (5 cols) */}
        <aside className="lg:col-span-5 space-y-6">
          {/* AI Analysis Panel */}
          <section
            className={`bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden ${
              activeTab !== 'analysis' ? 'hidden lg:block' : ''
            }`}
          >
            <div className="px-5 py-4 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436] flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {t.studio.analysisTitle}
              </h2>
              {activeCase.analysis && (
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {new Date(activeCase.analysis.analyzedAt).toLocaleTimeString(t.locale)}
                </span>
              )}
            </div>

            <div className="p-5">
              <p className="text-xs text-slate-600 dark:text-slate-400 pb-4 border-b border-slate-200 dark:border-[#1D2436] leading-relaxed mb-5">
                {t.studio.analysisDisclaimer}
              </p>

              {!activeCase.analysis ? (
                <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  {t.studio.analysisEmpty}
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-[#1D2436]">
                {/* Contradictions */}
                <div className="pb-5">
                  <h3 className="text-xs font-semibold text-red-700 dark:text-red-400 mb-2.5">
                    {t.studio.contradictionsTitle} ({activeCase.analysis.contradictions.length})
                  </h3>
                  {activeCase.analysis.contradictions.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.studio.noContradictions}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {activeCase.analysis.contradictions.map((c) => (
                        <div
                          key={c.id}
                          className="p-3 rounded-lg bg-red-50/60 dark:bg-red-950/25 text-xs space-y-1.5"
                        >
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {c.summary}
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            <span className="font-mono text-red-700 dark:text-red-400">[{c.timestampA}]</span>{' '}
                            “{c.excerptA}”
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            <span className="font-mono text-red-700 dark:text-red-400">[{c.timestampB}]</span>{' '}
                            “{c.excerptB}”
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Repetitions */}
                <div className="py-5">
                  <h3 className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2.5">
                    {t.studio.repetitionsTitle} ({activeCase.analysis.repetitions.length})
                  </h3>
                  {activeCase.analysis.repetitions.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.studio.noRepetitions}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {activeCase.analysis.repetitions.map((r) => (
                        <div
                          key={r.id}
                          className="p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/25 text-xs space-y-1"
                        >
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {r.summary}
                          </div>
                          <div className="font-mono text-slate-500 dark:text-slate-400">
                            {r.timestamps.join(' · ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recommended Clarifying Questions */}
                <div className="py-5">
                  <h3 className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2.5">
                    {t.studio.recommendedQuestionsTitle}
                  </h3>
                  <ul className="divide-y divide-slate-100 dark:divide-[#1E293B]">
                    {activeCase.analysis.recommendedQuestions.map((q, idx) => (
                      <li
                        key={idx}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2.5 text-xs text-slate-800 dark:text-slate-200"
                      >
                        <span className="leading-relaxed">{q}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyQuestion(q, `analysis-${idx}`)}
                          className="text-blue-600 dark:text-blue-400 hover:underline shrink-0 inline-flex items-center gap-1 font-medium cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedKey === `analysis-${idx}` ? t.studio.copied : t.studio.copyQuestion}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Timeline */}
                {activeCase.analysis.timeline.length > 0 && (
                  <div className="py-5">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-2.5">
                      {t.studio.timelineTitle}
                    </h3>
                    <div className="divide-y divide-slate-100 dark:divide-[#1E293B]">
                      {activeCase.analysis.timeline.map((ev) => (
                        <div key={ev.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                          <div className="font-mono font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>{ev.dateOrTime}</span>
                            {ev.location && (
                              <span className="font-sans font-normal text-slate-500">
                                · {ev.location}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-slate-600 dark:text-slate-300">{ev.action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                    {/* Extracted Entities */}
                    <div className="pt-5">
                      <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-2.5">
                        {t.studio.entitiesTitle}
                      </h3>
                      <div className="divide-y divide-slate-100 dark:divide-[#1D2436] text-xs">
                        {(
                          Object.keys(t.studio.entityGroups) as Array<
                            keyof typeof t.studio.entityGroups
                          >
                        ).map((key) => {
                          const vals = activeCase.analysis?.entities[key] ?? [];
                          if (vals.length === 0) return null;
                          return (
                            <div key={key} className="py-2 first:pt-0 last:pb-0">
                              <div className="font-medium text-slate-500 dark:text-slate-400">
                                {t.studio.entityGroups[key]}
                              </div>
                              <div className="mt-0.5 text-slate-900 dark:text-slate-100">
                                {vals.join(', ')}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
            </div>
          </section>

          {/* Audio Integrity & Interruptions Card */}
          <section
            className={`bg-white dark:bg-[#0C0F18] border border-slate-200 dark:border-[#1D2436] rounded-xl overflow-hidden ${
              activeTab !== 'audio' ? 'hidden lg:block' : ''
            }`}
          >
            <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-[#080A12] border-b border-slate-200 dark:border-[#1D2436] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {t.studio.interruptionsLogTitle}
              </h2>
            </div>

            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                {t.studio.immutableNotice}
              </p>

              {activeCase.audioRecords.length > 0 && (
                <div className="mb-3 divide-y divide-slate-100 dark:divide-[#1D2436] border-y border-slate-200 dark:border-[#1D2436]">
                  {activeCase.audioRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="py-2 text-xs flex items-center justify-between gap-2"
                    >
                      <span className="font-mono truncate text-slate-700 dark:text-slate-300">
                        SHA-256: {rec.sha256Hash.slice(0, 18)}…
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 shrink-0">
                        {formatDuration(rec.durationSec)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {interruptions.length === 0 &&
              activeCase.audioRecords.every((a) => a.interruptions.length === 0) ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.studio.noInterruptions}
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {[
                    ...interruptions,
                    ...activeCase.audioRecords.flatMap((a) => a.interruptions),
                  ].map((intItem) => (
                    <li key={intItem.id} className="font-mono">
                      [{formatDuration(intItem.elapsedSec)}] {t.studio.interruptionTypes[intItem.type]}: {intItem.detail}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
