import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  AiAnalysisResult,
  LiveAdviceResult,
  SpeakerRole,
  SpeechLanguage,
  UiLanguage,
  Utterance,
} from './types.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function callWithRetry<T>(fn: () => Promise<T>, attempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429');
      if (!isTransient || i === attempts - 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 900 * (i + 1)));
    }
  }
  throw lastErr;
}

function normalizeAudioMimeType(rawMime: string): string {
  const base = rawMime.split(';')[0].trim().toLowerCase();
  if (
    base === 'audio/mp3' ||
    base === 'audio/mpeg' ||
    base === 'audio/wav' ||
    base === 'audio/x-wav' ||
    base === 'audio/webm' ||
    base === 'audio/ogg' ||
    base === 'audio/mp4' ||
    base === 'audio/m4a' ||
    base === 'audio/aac' ||
    base === 'audio/flac'
  ) {
    return base === 'audio/mpeg' ? 'audio/mp3' : base === 'audio/x-wav' ? 'audio/wav' : base;
  }
  return 'audio/webm';
}

export function formatSecondsToTimestamp(sec: number): string {
  const total = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface TranscribedSegment {
  speaker: SpeakerRole;
  offsetSec: number;
  detectedLanguage: 'uz' | 'ru' | 'en';
  originalText: string;
  translatedText: string;
  hasUnclearWords: boolean;
  unclearSegments: string[];
}

const LANGUAGE_LABELS: Record<UiLanguage, string> = {
  uz: 'Uzbek (Latin script)',
  ru: 'Russian (Cyrillic script)',
  en: 'English',
};

export async function transcribeAndTranslateAudio(params: {
  audioBase64: string;
  mimeType: string;
  speechLanguageMode: SpeechLanguage;
  targetLanguage: UiLanguage;
  defaultSpeaker: SpeakerRole;
  baseOffsetSec: number;
}): Promise<{ rawTranscript: string; segments: TranscribedSegment[] }> {
  const ai = getAiClient();
  const normalizedMime = normalizeAudioMimeType(params.mimeType);

  const audioPart = {
    inlineData: {
      mimeType: normalizedMime,
      data: params.audioBase64,
    },
  };

  // Step 1: Verbatim audio transcription using gemini-3.5-transcribe
  const speechHint =
    params.speechLanguageMode === 'mixed'
      ? 'The speakers may switch freely between Uzbek, Russian, and English within the same conversation or sentence.'
      : `Primary spoken language hint: ${LANGUAGE_LABELS[params.speechLanguageMode]}. Still preserve any words spoken in Uzbek, Russian, or English verbatim.`;

  const transcribePrompt = [
    'Transcribe this official investigative interrogation audio verbatim.',
    speechHint,
    'Rules:',
    '1. Do NOT invent, guess, or hallucinate unclear or inaudible words. Mark any unintelligible or muffled word/phrase strictly as [tushunarsiz] (or [unclear]).',
    '2. Preserve the exact original language of every sentence (Uzbek in Latin script, Russian in Cyrillic script, English in English). Do NOT translate during transcription.',
    '3. Separate speaker turns clearly if multiple voices are heard (e.g., Investigator vs Questioned Person) and note approximate offset seconds [MM:SS] if possible.',
    '4. If the audio is silent or contains no intelligible speech, output exactly: [NO_SPEECH].',
  ].join('\n');

  const transcribeResponse = await callWithRetry(() =>
    ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: { parts: [audioPart, { text: transcribePrompt }] },
    })
  );

  const rawTranscript = (transcribeResponse.text ?? '').trim();
  if (!rawTranscript || rawTranscript === '[NO_SPEECH]') {
    return { rawTranscript: '', segments: [] };
  }

  // Step 2: Structure into speaker-diarized, language-detected, translated segments via gemini-4-hydrogen
  const structuringPrompt = [
    `Analyze the following verbatim interrogation transcript and split it into chronological speech segments.`,
    `Target translation language: ${LANGUAGE_LABELS[params.targetLanguage]}.`,
    `Default speaker if speaker cannot be inferred from context/markers: "${params.defaultSpeaker}".`,
    `Strict rules:`,
    `- Never alter, fabricate, or fill in [tushunarsiz] / [unclear] markers. Keep unclear markers intact in both originalText and translatedText, and set hasUnclearWords = true with unclearSegments listing the unclear parts.`,
    `- Detect the exact spoken language of EACH individual segment independently ("uz", "ru", or "en").`,
    `- Keep "originalText" strictly in the spoken language as transcribed.`,
    `- Provide an accurate legal/procedural translation in "translatedText" in ${LANGUAGE_LABELS[params.targetLanguage]}. If the segment is already in ${LANGUAGE_LABELS[params.targetLanguage]}, keep "translatedText" accurately polished in that same language without altering meaning.`,
    `- Estimate relative offsetSec from the start of this clip (0, 5, 12, ...).`,
    `\nVerbatim transcript:\n"""\n${rawTranscript}\n"""`,
  ].join('\n');

  const structuredResponse = await callWithRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: structuringPrompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          segments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                speaker: {
                  type: Type.STRING,
                  description: 'Either "investigator" or "subject"',
                },
                offsetSec: {
                  type: Type.NUMBER,
                  description: 'Approximate seconds from the start of this audio clip',
                },
                detectedLanguage: {
                  type: Type.STRING,
                  description: 'Detected spoken language code: "uz", "ru", or "en"',
                },
                originalText: {
                  type: Type.STRING,
                  description: 'Verbatim original text in the spoken language',
                },
                translatedText: {
                  type: Type.STRING,
                  description: 'Accurate translation into target language',
                },
                hasUnclearWords: {
                  type: Type.BOOLEAN,
                  description: 'True if text contains [tushunarsiz] or [unclear]',
                },
                unclearSegments: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'List of unclear snippets or context around unclear markers',
                },
              },
              required: [
                'speaker',
                'offsetSec',
                'detectedLanguage',
                'originalText',
                'translatedText',
                'hasUnclearWords',
              ],
            },
          },
        },
        required: ['segments'],
      },
    },
    })
  );

  const parsed = JSON.parse((structuredResponse.text ?? '{"segments":[]}').trim()) as {
    segments?: Array<{
      speaker?: string;
      offsetSec?: number;
      detectedLanguage?: string;
      originalText?: string;
      translatedText?: string;
      hasUnclearWords?: boolean;
      unclearSegments?: string[];
    }>;
  };

  const segments: TranscribedSegment[] = (parsed.segments ?? [])
    .filter((s) => s.originalText && s.originalText.trim().length > 0)
    .map((s, idx) => {
      const lang = s.detectedLanguage === 'ru' || s.detectedLanguage === 'en' ? s.detectedLanguage : 'uz';
      const speaker: SpeakerRole = s.speaker === 'investigator' ? 'investigator' : s.speaker === 'subject' ? 'subject' : params.defaultSpeaker;
      const orig = (s.originalText ?? '').trim();
      const hasUnclear =
        Boolean(s.hasUnclearWords) ||
        orig.toLowerCase().includes('[tushunarsiz]') ||
        orig.toLowerCase().includes('[unclear]');
      return {
        speaker,
        offsetSec: params.baseOffsetSec + Math.max(0, Number.isFinite(s.offsetSec) ? Number(s.offsetSec) : idx * 4),
        detectedLanguage: lang,
        originalText: orig,
        translatedText: (s.translatedText ?? orig).trim(),
        hasUnclearWords: hasUnclear,
        unclearSegments: s.unclearSegments ?? [],
      };
    });

  return { rawTranscript, segments };
}

export async function translateTextSegment(params: {
  text: string;
  targetLanguage: UiLanguage;
}): Promise<{ detectedLanguage: 'uz' | 'ru' | 'en'; translatedText: string }> {
  const ai = getAiClient();
  const response = await callWithRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Detect the primary language ("uz", "ru", or "en") of the following statement and translate it accurately into ${LANGUAGE_LABELS[params.targetLanguage]} while preserving any [tushunarsiz] or [unclear] markers verbatim.\n\nStatement:\n"""\n${params.text}\n"""`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedLanguage: { type: Type.STRING },
            translatedText: { type: Type.STRING },
          },
          required: ['detectedLanguage', 'translatedText'],
        },
      },
    })
  );

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    detectedLanguage?: string;
    translatedText?: string;
  };
  const lang = parsed.detectedLanguage === 'ru' || parsed.detectedLanguage === 'en' ? parsed.detectedLanguage : 'uz';
  return {
    detectedLanguage: lang,
    translatedText: (parsed.translatedText ?? params.text).trim(),
  };
}

export async function analyzeInterrogationTranscript(params: {
  utterances: Utterance[];
  analysisLanguage: UiLanguage;
}): Promise<AiAnalysisResult> {
  const ai = getAiClient();

  const transcriptLines = params.utterances.map((u) => ({
    id: u.id,
    speaker: u.speaker,
    timestamp: u.timestampLabel,
    detectedLanguage: u.detectedLanguage,
    originalText: u.originalText,
    translatedText: u.translatedText,
  }));

  const prompt = [
    `You are an analytical assistant helping an investigator review an official interrogation transcript.`,
    `Output ALL summaries, contradiction explanations, recommended questions, timeline descriptions, and extracted entity descriptions in: ${LANGUAGE_LABELS[params.analysisLanguage]}.`,
    `Important procedural boundary: NEVER accuse someone of lying based on tone, emotion, or pauses. Only identify factual semantic repetitions, direct factual contradictions across statements, chronological events, named entities, and neutral clarifying follow-up questions for the investigator.`,
    `Transcript JSON:\n${JSON.stringify(transcriptLines)}`,
  ].join('\n\n');

  const response = await callWithRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          repetitions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                utteranceIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                timestamps: { type: Type.ARRAY, items: { type: Type.STRING } },
                excerpts: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['summary', 'utteranceIds', 'timestamps', 'excerpts'],
            },
          },
          contradictions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                severity: { type: Type.STRING, description: '"high" or "medium"' },
                summary: { type: Type.STRING },
                utteranceIdA: { type: Type.STRING },
                utteranceIdB: { type: Type.STRING },
                timestampA: { type: Type.STRING },
                timestampB: { type: Type.STRING },
                excerptA: { type: Type.STRING },
                excerptB: { type: Type.STRING },
              },
              required: [
                'severity',
                'summary',
                'utteranceIdA',
                'utteranceIdB',
                'timestampA',
                'timestampB',
                'excerptA',
                'excerptB',
              ],
            },
          },
          recommendedQuestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          timeline: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dateOrTime: { type: Type.STRING },
                location: { type: Type.STRING },
                persons: { type: Type.ARRAY, items: { type: Type.STRING } },
                action: { type: Type.STRING },
                sourceUtteranceId: { type: Type.STRING },
              },
              required: ['dateOrTime', 'location', 'persons', 'action'],
            },
          },
          entities: {
            type: Type.OBJECT,
            properties: {
              persons: { type: Type.ARRAY, items: { type: Type.STRING } },
              datesTimes: { type: Type.ARRAY, items: { type: Type.STRING } },
              addresses: { type: Type.ARRAY, items: { type: Type.STRING } },
              relationships: { type: Type.ARRAY, items: { type: Type.STRING } },
              incidentDetails: { type: Type.ARRAY, items: { type: Type.STRING } },
              repeatedFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
              needsClarification: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'persons',
              'datesTimes',
              'addresses',
              'relationships',
              'incidentDetails',
              'repeatedFacts',
              'needsClarification',
            ],
          },
        },
        required: ['repetitions', 'contradictions', 'recommendedQuestions', 'timeline', 'entities'],
      },
    },
    })
  );

  const parsed = JSON.parse((response.text ?? '{}').trim()) as Omit<
    AiAnalysisResult,
    'analyzedAt' | 'analysisLanguage'
  >;

  return {
    analyzedAt: new Date().toISOString(),
    analysisLanguage: params.analysisLanguage,
    repetitions: (parsed.repetitions ?? []).map((r, i) => ({ ...r, id: `rep-${i + 1}` })),
    contradictions: (parsed.contradictions ?? []).map((c, i) => ({
      ...c,
      id: `con-${i + 1}`,
      severity: c.severity === 'high' ? 'high' : 'medium',
    })),
    recommendedQuestions: parsed.recommendedQuestions ?? [],
    timeline: (parsed.timeline ?? []).map((t, i) => ({ ...t, id: `tl-${i + 1}` })),
    entities: parsed.entities ?? {
      persons: [],
      datesTimes: [],
      addresses: [],
      relationships: [],
      incidentDetails: [],
      repeatedFacts: [],
      needsClarification: [],
    },
  };
}

export async function generateLiveInterrogationAdvice(params: {
  utterances: Utterance[];
  subjectName: string;
  subjectRole: string;
  analysisLanguage: UiLanguage;
}): Promise<LiveAdviceResult> {
  const ai = getAiClient();

  const recentUtterances = params.utterances.slice(-24).map((u) => ({
    speaker: u.speaker,
    timestamp: u.timestampLabel,
    originalText: u.originalText,
    translatedText: u.translatedText,
  }));

  const prompt = [
    `You are a real-time co-pilot advising an investigator DURING an ongoing live interrogation.`,
    `Subject: ${params.subjectName} (${params.subjectRole}).`,
    `Output EVERYTHING strictly in: ${LANGUAGE_LABELS[params.analysisLanguage]}.`,
    `Task:`,
    `1. Give a brief 1-sentence "focusSummary" of the most important point or gap in the latest answers.`,
    `2. Provide 2 to 4 concrete, ready-to-ask follow-up questions in "suggestions" so the investigator can immediately ask them right now during the interrogation ("Shunday deb so‘rab ko‘ring").`,
    `Rules: Never accuse someone of lying based on tone/emotion. Focus on clarifying dates, times, locations, witnesses, inconsistencies, or missing factual details. Keep each question natural, polite/official, and direct.`,
    `Recent transcript JSON:\n${JSON.stringify(recentUtterances)}`,
  ].join('\n\n');

  const response = await callWithRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            focusSummary: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  priority: { type: Type.STRING, description: '"high" or "normal"' },
                },
                required: ['question', 'reason', 'priority'],
              },
            },
          },
          required: ['focusSummary', 'suggestions'],
        },
      },
    })
  );

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    focusSummary?: string;
    suggestions?: Array<{
      question?: string;
      reason?: string;
      priority?: string;
    }>;
  };

  return {
    updatedAt: new Date().toISOString(),
    language: params.analysisLanguage,
    focusSummary: (parsed.focusSummary ?? '').trim(),
    suggestions: (parsed.suggestions ?? [])
      .filter((s) => s.question && s.question.trim().length > 0)
      .slice(0, 4)
      .map((s, idx) => ({
        id: `adv-${Date.now()}-${idx + 1}`,
        question: s.question!.trim(),
        reason: (s.reason ?? '').trim(),
        priority: s.priority === 'high' ? 'high' : 'normal',
      })),
  };
}

