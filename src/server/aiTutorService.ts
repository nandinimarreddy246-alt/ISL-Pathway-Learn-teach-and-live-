import { GoogleGenAI } from '@google/genai';
import type {
  AiConversationPractice,
  AiLessonSummaryData,
  AiPracticeQuestion,
  AiPracticeSet,
  AiShortExercise,
  AiVocabularyItem,
  PracticeMode,
  SignExplanationDetail,
  TutorRecommendedLesson,
  TutorResponsePayload,
} from '../types/isl.ts';
import { ALL_LESSONS, COURSE_CATEGORIES } from '../utils/curriculum.ts';
import {
  UNVERIFIED_SIGN_FALLBACK,
  buildVerifiedCurriculumContext,
  isSignLookupQuery,
  searchVerifiedReferences,
} from '../utils/curriculumGrounding.ts';

export const GEMINI_TUTOR_MODEL = 'gemini-4-hydrogen';

export class GeminiServiceError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode = 500, code = 'GEMINI_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiServiceError(
      'The Gemini API key is not configured on the server yet. Please add GEMINI_API_KEY in Settings > Secrets.',
      503,
      'MISSING_GEMINI_API_KEY',
    );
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

function mapGeminiSdkError(err: unknown): GeminiServiceError {
  if (err instanceof GeminiServiceError) return err;

  const message = err instanceof Error ? err.message : String(err);
  const statusMatch = message.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  const statusCode = statusMatch ? Number.parseInt(statusMatch[1], 10) : 502;

  if (statusCode === 400 || message.includes('API_KEY_INVALID')) {
    return new GeminiServiceError(
      'Gemini rejected the request or API key. Check GEMINI_API_KEY in Settings > Secrets.',
      400,
      'API_KEY_INVALID',
    );
  }
  if (statusCode === 403 || message.includes('PERMISSION_DENIED')) {
    return new GeminiServiceError(
      'Gemini API permission was denied. Check your API key in Settings > Secrets.',
      403,
      'PERMISSION_DENIED',
    );
  }
  if (statusCode === 429 || message.includes('RESOURCE_EXHAUSTED')) {
    return new GeminiServiceError(
      'Gemini API rate limit or quota reached. Please wait a moment and try again.',
      429,
      'RESOURCE_EXHAUSTED',
    );
  }
  if (statusCode === 404 || message.includes('NOT_FOUND')) {
    return new GeminiServiceError(
      `Configured Gemini model (${GEMINI_TUTOR_MODEL}) was not found.`,
      404,
      'MODEL_NOT_FOUND',
    );
  }

  return new GeminiServiceError(
    'Unable to reach Gemini right now. Please try again shortly.',
    statusCode >= 500 ? statusCode : 502,
    'GEMINI_UPSTREAM_ERROR',
  );
}

async function runWithTransientRetry<T>(fn: () => Promise<T>): Promise<T> {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = /\b(500|502|503|504|ECONNRESET|ETIMEDOUT)\b/.test(msg);
      if (!isTransient || attempt === maxAttempts) {
        throw mapGeminiSdkError(err);
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
    }
  }

  throw mapGeminiSdkError(lastError);
}

export type TutorChatMode =
  | 'tutor'
  | 'explain-sign'
  | 'grammar'
  | 'revision'
  | 'etiquette';

export interface TutorChatInput {
  message: string;
  mode: TutorChatMode;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  completedLessonIds: string[];
  enrolledCourseIds: string[];
  learningTrack?: string;
}

const TUTOR_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    answer: {
      type: 'string',
      description:
        'Beginner-friendly, helpful plain-text answer. Never fabricate ISL signs, handshapes, or grammatical rules.',
    },
    isSignQuery: {
      type: 'boolean',
      description:
        'True when the student asks how to sign or express an English word or phrase in ISL.',
    },
    wordOrPhrase: {
      type: 'string',
      description:
        'The English word or phrase the student asked about, or empty string if not a sign lookup.',
    },
    islContext: {
      type: 'string',
      description:
        'Beginner explanation of the word/phrase meaning and conversational context in ISL.',
    },
    verifiedPhysicalStepsAvailable: {
      type: 'boolean',
      description:
        'Set true ONLY if explicit step-by-step handshape/movement instructions appear verbatim in the supplied verified ISLRTC/NCERT curriculum text; otherwise MUST be false.',
    },
    steps: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Step-by-step physical instructions ONLY when verifiedPhysicalStepsAvailable is true; otherwise empty array [].',
    },
    handshape: { type: 'string' },
    movement: { type: 'string' },
    palmOrientation: { type: 'string' },
    facialExpression: { type: 'string' },
    alternativeUsages: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Context-dependent usage notes or alternative formal/informal contexts in ISL.',
    },
    verifiedPoints: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Key facts grounded directly in the supplied ISLRTC/NCERT curriculum notes.',
    },
    generalGuidancePoints: {
      type: 'array',
      items: { type: 'string' },
      description:
        'General study tips clearly separated from verified ISLRTC/NCERT sign demonstrations.',
    },
    uncertaintyNote: {
      type: 'string',
      description:
        'Explicit uncertainty notice whenever a sign demonstration or rule cannot be verified from the supplied materials.',
    },
    recommendedLessonIds: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Up to 3 valid lesson IDs from the curriculum matching the student question and progress.',
    },
    recommendationReasons: {
      type: 'array',
      items: { type: 'string' },
      description: 'Short 1-sentence reasons matching recommendedLessonIds.',
    },
    suggestedFollowUps: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 3 concise follow-up questions.',
    },
  },
  required: [
    'answer',
    'isSignQuery',
    'wordOrPhrase',
    'islContext',
    'verifiedPhysicalStepsAvailable',
    'steps',
    'handshape',
    'movement',
    'palmOrientation',
    'facialExpression',
    'alternativeUsages',
    'verifiedPoints',
    'generalGuidancePoints',
    'uncertaintyNote',
    'recommendedLessonIds',
    'recommendationReasons',
    'suggestedFollowUps',
  ],
};

function buildTutorSystemInstruction(curriculumText: string): string {
  return [
    'You are the ISL Pathway Text-Based AI Tutor for beginner Indian Sign Language (ISL) students.',
    'STRICT ACCURACY, GRAMMAR & RESPONSIBLE AI RULES:',
    '1. Prioritize the verified ISLRTC and NCERT curriculum lessons provided below.',
    '2. NEVER fabricate ISL signs, handshapes, finger placements, movements, palm orientations, or grammatical rules.',
    '3. Do NOT claim that English word order always corresponds directly to ISL sentence structure. Explicitly explain that ISL has its own visual grammar, spatial conventions, and non-manual signals.',
    '4. Clearly distinguish verified curriculum facts ("verifiedPoints") from general educational study guidance ("generalGuidancePoints").',
    '5. EXPLAIN A SIGN RULE: The curriculum notes below contain course concepts and links to official ISLRTC & NCERT videos, NOT frame-by-frame physical handshape descriptions of individual signs. Therefore, when a student asks how to sign an English word or phrase:',
    '   - Identify the word/phrase ("wordOrPhrase"), explain its meaning/context in ISL ("islContext"), and mention context-dependent or formal/informal nuances ("alternativeUsages").',
    '   - Because verified physical step-by-step handshape/movement transcriptions are NOT present in the local text reference, set "verifiedPhysicalStepsAvailable" to false, leave "steps" as [] (empty), leave "handshape", "movement", "palmOrientation", and "facialExpression" empty "", and include this exact notice in "uncertaintyNote":',
    `     "${UNVERIFIED_SIGN_FALLBACK}"`,
    '   - Recommend the matching verified ISLRTC/NCERT video lesson (for example greetings-2 for greetings/hello, alphabets-1 for manual alphabet, etc.) and the official ISLRTC Dictionary (https://islrtc.nic.in/).',
    '6. Never ask for or share private student details.',
    '',
    curriculumText,
  ].join('\n');
}

export async function generateTutorReply(
  input: TutorChatInput,
): Promise<TutorResponsePayload> {
  const ai = getGeminiClient();
  const { curriculumText } = buildVerifiedCurriculumContext({
    completedLessonIds: input.completedLessonIds,
    enrolledCourseIds: input.enrolledCourseIds,
    learningTrack: input.learningTrack,
  });

  const historyLines = input.history
    .slice(-6)
    .map(
      (turn) =>
        `${turn.role === 'user' ? 'Student' : 'Tutor'}: ${turn.text.slice(0, 500)}`,
    )
    .join('\n');

  const detectedSignQuery =
    input.mode === 'explain-sign' || isSignLookupQuery(input.message);

  const modeHint = detectedSignQuery
    ? 'The student is asking how to express a word or phrase in Indian Sign Language. Identify the word/phrase, explain its ISL meaning and context-dependent usage, and strictly apply the unverified-sign fallback if no verified physical step-by-step description exists in the provided curriculum text.'
    : input.mode === 'grammar'
      ? 'Focus on beginner-friendly ISL grammar and sentence structure (explicitly noting English word order does not directly match ISL structure) and non-manual signals.'
      : input.mode === 'revision'
        ? 'Provide a beginner revision summary tailored to completed and upcoming lessons.'
        : input.mode === 'etiquette'
          ? 'Explain Deaf culture and respectful visual communication etiquette.'
          : 'Respond as a supportive beginner Indian Sign Language tutor.';

  const userPrompt = [
    `Mode instruction: ${modeHint}`,
    historyLines ? `Recent session conversation:\n${historyLines}` : '',
    `Current student message: ${input.message}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const interaction = await runWithTransientRetry(() =>
    ai.interactions.create({
      model: GEMINI_TUTOR_MODEL,
      input: userPrompt,
      system_instruction: buildTutorSystemInstruction(curriculumText),
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: TUTOR_RESPONSE_SCHEMA,
      },
    }),
  );

  const rawJson = interaction.output_text?.trim();
  if (!rawJson) {
    throw new GeminiServiceError(
      'Gemini returned an empty response. Please try asking again.',
      502,
      'EMPTY_GEMINI_RESPONSE',
    );
  }

  let parsed: {
    answer?: string;
    isSignQuery?: boolean;
    wordOrPhrase?: string;
    islContext?: string;
    verifiedPhysicalStepsAvailable?: boolean;
    steps?: string[];
    handshape?: string;
    movement?: string;
    palmOrientation?: string;
    facialExpression?: string;
    alternativeUsages?: string[];
    verifiedPoints?: string[];
    generalGuidancePoints?: string[];
    uncertaintyNote?: string;
    recommendedLessonIds?: string[];
    recommendationReasons?: string[];
    suggestedFollowUps?: string[];
  };

  try {
    parsed = JSON.parse(rawJson) as typeof parsed;
  } catch {
    throw new GeminiServiceError(
      'Gemini returned an unexpected format. Please retry your question.',
      502,
      'INVALID_GEMINI_JSON',
    );
  }

  const lessonById = new Map(ALL_LESSONS.map((l) => [l.id, l]));
  const courseById = new Map(COURSE_CATEGORIES.map((c) => [c.id, c]));

  const recommendedLessons: TutorRecommendedLesson[] = [];
  const seenLessonIds = new Set<string>();
  const rawRecIds = Array.isArray(parsed.recommendedLessonIds)
    ? parsed.recommendedLessonIds
    : [];
  const rawReasons = Array.isArray(parsed.recommendationReasons)
    ? parsed.recommendationReasons
    : [];

  rawRecIds.forEach((id, idx) => {
    const lesson = lessonById.get(id);
    if (!lesson || seenLessonIds.has(lesson.id)) return;
    seenLessonIds.add(lesson.id);
    const course = courseById.get(lesson.courseId);
    recommendedLessons.push({
      courseId: lesson.courseId,
      courseTitle: course?.title ?? 'ISL Course',
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      reason:
        typeof rawReasons[idx] === 'string' && rawReasons[idx].trim()
          ? rawReasons[idx].trim()
          : 'Matches your question and current ISL learning pathway.',
    });
  });

  // Server-side guardrail for Explain-a-Sign: never present guessed physical steps
  // since the approved curriculum text does not store frame-by-frame sign transcriptions.
  const isSign = Boolean(parsed.isSignQuery) || detectedSignQuery;
  let signExplanation: SignExplanationDetail | undefined;
  let uncertaintyNote =
    typeof parsed.uncertaintyNote === 'string' && parsed.uncertaintyNote.trim()
      ? parsed.uncertaintyNote.trim()
      : undefined;

  if (isSign) {
    const wordOrPhrase =
      typeof parsed.wordOrPhrase === 'string' && parsed.wordOrPhrase.trim()
        ? parsed.wordOrPhrase.trim()
        : input.message.trim().slice(0, 80);

    signExplanation = {
      wordOrPhrase,
      isVerified: false,
      islContext:
        typeof parsed.islContext === 'string' && parsed.islContext.trim()
          ? parsed.islContext.trim()
          : `Context and beginner usage notes for "${wordOrPhrase}" in Indian Sign Language.`,
      steps: [],
      alternativeUsages: Array.isArray(parsed.alternativeUsages)
        ? parsed.alternativeUsages
            .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
            .slice(0, 4)
        : [],
    };

    if (!uncertaintyNote || !uncertaintyNote.includes("couldn't verify an accurate ISL demonstration")) {
      uncertaintyNote = UNVERIFIED_SIGN_FALLBACK;
    }
  }

  let answerText =
    typeof parsed.answer === 'string' && parsed.answer.trim()
      ? parsed.answer.trim()
      : 'Please review the verified ISL Pathway resources below.';

  if (isSign && !answerText.includes("couldn't verify an accurate ISL demonstration")) {
    answerText = `${answerText}\n\n${UNVERIFIED_SIGN_FALLBACK}`;
  }

  const searchQueryParts = [
    input.message,
    ...recommendedLessons.map((rec) => rec.lessonTitle),
  ];
  const referencedResources = searchVerifiedReferences(searchQueryParts.join(' '), {
    completedLessonIds: input.completedLessonIds,
    limit: 4,
  });

  return {
    answer: answerText,
    signExplanation,
    verifiedPoints: Array.isArray(parsed.verifiedPoints)
      ? parsed.verifiedPoints
          .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
          .slice(0, 5)
      : [],
    generalGuidancePoints: Array.isArray(parsed.generalGuidancePoints)
      ? parsed.generalGuidancePoints
          .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
          .slice(0, 4)
      : [],
    uncertaintyNote,
    recommendedLessons: recommendedLessons.slice(0, 3),
    referencedResources,
    suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
      ? parsed.suggestedFollowUps
          .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
          .slice(0, 3)
      : [],
    model: GEMINI_TUTOR_MODEL,
  };
}

export interface PracticeGenerationInput {
  practiceMode: PracticeMode;
  focusCourseId: string;
  questionCount: number;
  completedLessonIds: string[];
  enrolledCourseIds: string[];
  learningTrack?: string;
}

function getPracticeSchemaForMode(mode: PracticeMode) {
  if (mode === 'vocabulary') {
    return {
      type: 'object',
      properties: {
        title: { type: 'string' },
        focusLabel: { type: 'string' },
        vocabularyItems: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              term: { type: 'string' },
              contextNote: { type: 'string' },
              selfCheckPrompt: { type: 'string' },
              verifiedAnswer: { type: 'string' },
              recommendedLessonId: { type: 'string' },
            },
            required: [
              'term',
              'contextNote',
              'selfCheckPrompt',
              'verifiedAnswer',
              'recommendedLessonId',
            ],
          },
        },
      },
      required: ['title', 'focusLabel', 'vocabularyItems'],
    };
  }

  if (mode === 'short-exercise') {
    return {
      type: 'object',
      properties: {
        title: { type: 'string' },
        focusLabel: { type: 'string' },
        shortExercises: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              prompt: { type: 'string' },
              hint: { type: 'string' },
              sampleAnswer: { type: 'string' },
              explanation: { type: 'string' },
              recommendedLessonId: { type: 'string' },
            },
            required: [
              'prompt',
              'hint',
              'sampleAnswer',
              'explanation',
              'recommendedLessonId',
            ],
          },
        },
      },
      required: ['title', 'focusLabel', 'shortExercises'],
    };
  }

  if (mode === 'lesson-summary') {
    return {
      type: 'object',
      properties: {
        title: { type: 'string' },
        focusLabel: { type: 'string' },
        lessonSummary: {
          type: 'object',
          properties: {
            overview: { type: 'string' },
            keyTakeaways: { type: 'array', items: { type: 'string' } },
            practicePrompt: { type: 'string' },
            modelAnswer: { type: 'string' },
            recommendedLessonId: { type: 'string' },
          },
          required: [
            'overview',
            'keyTakeaways',
            'practicePrompt',
            'modelAnswer',
            'recommendedLessonId',
          ],
        },
      },
      required: ['title', 'focusLabel', 'lessonSummary'],
    };
  }

  if (mode === 'conversation') {
    return {
      type: 'object',
      properties: {
        title: { type: 'string' },
        focusLabel: { type: 'string' },
        conversationPractice: {
          type: 'object',
          properties: {
            scenarioTitle: { type: 'string' },
            settingDescription: { type: 'string' },
            dialogueTurns: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  speaker: { type: 'string' },
                  message: { type: 'string' },
                  etiquetteOrGrammarNote: { type: 'string' },
                },
                required: ['speaker', 'message', 'etiquetteOrGrammarNote'],
              },
            },
            checkQuestion: { type: 'string' },
            checkOptions: { type: 'array', items: { type: 'string' } },
            correctOptionIndex: { type: 'integer' },
            checkExplanation: { type: 'string' },
            recommendedLessonId: { type: 'string' },
          },
          required: [
            'scenarioTitle',
            'settingDescription',
            'dialogueTurns',
            'checkQuestion',
            'checkOptions',
            'correctOptionIndex',
            'checkExplanation',
            'recommendedLessonId',
          ],
        },
      },
      required: ['title', 'focusLabel', 'conversationPractice'],
    };
  }

  return {
    type: 'object',
    properties: {
      title: { type: 'string' },
      focusLabel: { type: 'string' },
      questions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            prompt: { type: 'string' },
            options: {
              type: 'array',
              items: { type: 'string' },
            },
            correctIndex: { type: 'integer' },
            explanation: { type: 'string' },
            recommendedLessonId: { type: 'string' },
          },
          required: [
            'prompt',
            'options',
            'correctIndex',
            'explanation',
            'recommendedLessonId',
          ],
        },
      },
    },
    required: ['title', 'focusLabel', 'questions'],
  };
}

export async function generateAiPracticeExercise(
  input: PracticeGenerationInput,
): Promise<AiPracticeSet> {
  const ai = getGeminiClient();
  const validCourse = COURSE_CATEGORIES.find((c) => c.id === input.focusCourseId);
  const { curriculumText, lessons } = buildVerifiedCurriculumContext({
    completedLessonIds: input.completedLessonIds,
    enrolledCourseIds: input.enrolledCourseIds,
    learningTrack: input.learningTrack,
    focusCourseId: validCourse?.id,
  });

  const safeCount = Math.max(3, Math.min(input.questionCount, 5));
  const mode = input.practiceMode;
  const courseLabel = validCourse?.title ?? 'Progress-Recommended ISL Topics';

  const modeDirections: Record<PracticeMode, string> = {
    mcq: `Create ${safeCount} beginner multiple-choice questions, each with 4 distinct options, a valid 0-based correctIndex (0..3), clear explanation, and a valid recommendedLessonId.`,
    vocabulary: `Create ${safeCount} beginner vocabulary & concept revision cards grounded in the curriculum topics (greetings, manual alphabet, numbers, everyday conversation). For each item, provide term, contextNote, a selfCheckPrompt question, verifiedAnswer (referring to official ISLRTC video/dictionary where physical signs are involved rather than fabricating handshapes), and recommendedLessonId.`,
    'short-exercise': `Create 3 beginner short practice exercises (observation, communication planning, or reflection prompts) with a helpful hint, sampleAnswer, clear explanation, and recommendedLessonId.`,
    'lesson-summary': `Create a concise beginner lesson summary covering overview, 4 keyTakeaways, a practicePrompt check-in question, modelAnswer, and the primary recommendedLessonId.`,
    conversation: `Create a beginner-level practice conversation scenario (4 natural dialogue turns showing visual attention, greetings/questions, and etiquette without inventing fake sign handshapes or English-only grammar rules), plus 1 multiple-choice checkQuestion with 4 checkOptions, correctOptionIndex, checkExplanation, and recommendedLessonId.`,
  };

  const systemInstruction = [
    'You generate beginner-level Indian Sign Language study practice materials grounded strictly in the approved ISLRTC and NCERT curriculum below.',
    'ACCURACY RULES:',
    '1. NEVER fabricate ISL handshapes, movements, palm orientations, or claim English word order always matches ISL grammar.',
    '2. Every recommendedLessonId MUST be one of the lesson IDs in the curriculum below.',
    `3. Task format: ${modeDirections[mode]}`,
    '',
    curriculumText,
  ].join('\n');

  const prompt = `Generate a ${mode} practice activity focused on "${courseLabel}".`;

  const interaction = await runWithTransientRetry(() =>
    ai.interactions.create({
      model: GEMINI_TUTOR_MODEL,
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: getPracticeSchemaForMode(mode),
      },
    }),
  );

  const rawJson = interaction.output_text?.trim();
  if (!rawJson) {
    throw new GeminiServiceError(
      'Gemini returned an empty practice response.',
      502,
      'EMPTY_GEMINI_RESPONSE',
    );
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawJson) as Record<string, unknown>;
  } catch {
    throw new GeminiServiceError(
      'Unable to parse generated practice exercise from Gemini.',
      502,
      'INVALID_GEMINI_JSON',
    );
  }

  const lessonById = new Map(ALL_LESSONS.map((l) => [l.id, l]));
  const fallbackLesson = lessons[0] ?? ALL_LESSONS[0];
  const resolveLesson = (id: unknown) =>
    (typeof id === 'string' && lessonById.get(id)) || fallbackLesson;

  let questions: AiPracticeQuestion[] = [];
  let vocabularyItems: AiVocabularyItem[] = [];
  let shortExercises: AiShortExercise[] = [];
  let lessonSummary: AiLessonSummaryData | undefined;
  let conversationPractice: AiConversationPractice | undefined;

  if (mode === 'mcq' && Array.isArray(parsed.questions)) {
    questions = parsed.questions
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .filter(
        (q) =>
          typeof q.prompt === 'string' &&
          Array.isArray(q.options) &&
          q.options.length >= 2 &&
          typeof q.correctIndex === 'number' &&
          q.correctIndex >= 0 &&
          q.correctIndex < q.options.length,
      )
      .slice(0, safeCount)
      .map((q, idx) => {
        const target = resolveLesson(q.recommendedLessonId);
        return {
          id: `ai-mcq-${Date.now()}-${idx}`,
          prompt: String(q.prompt).trim(),
          options: (q.options as unknown[]).slice(0, 4).map((o) => String(o).trim()),
          correctIndex: Math.floor(q.correctIndex as number),
          explanation:
            typeof q.explanation === 'string' && q.explanation.trim()
              ? q.explanation.trim()
              : `Review "${target.title}" for additional context.`,
          recommendedCourseId: target.courseId,
          recommendedLessonId: target.id,
          recommendedLessonTitle: target.title,
        };
      });
  } else if (mode === 'vocabulary' && Array.isArray(parsed.vocabularyItems)) {
    vocabularyItems = parsed.vocabularyItems
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .slice(0, safeCount)
      .map((v, idx) => {
        const target = resolveLesson(v.recommendedLessonId);
        return {
          id: `ai-voc-${Date.now()}-${idx}`,
          term: typeof v.term === 'string' ? v.term.trim() : 'ISL Concept',
          contextNote: typeof v.contextNote === 'string' ? v.contextNote.trim() : '',
          selfCheckPrompt:
            typeof v.selfCheckPrompt === 'string' ? v.selfCheckPrompt.trim() : '',
          verifiedAnswer:
            typeof v.verifiedAnswer === 'string' ? v.verifiedAnswer.trim() : '',
          recommendedCourseId: target.courseId,
          recommendedLessonId: target.id,
          recommendedLessonTitle: target.title,
        };
      });
  } else if (mode === 'short-exercise' && Array.isArray(parsed.shortExercises)) {
    shortExercises = parsed.shortExercises
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .slice(0, 4)
      .map((ex, idx) => {
        const target = resolveLesson(ex.recommendedLessonId);
        return {
          id: `ai-ex-${Date.now()}-${idx}`,
          prompt: typeof ex.prompt === 'string' ? ex.prompt.trim() : '',
          hint: typeof ex.hint === 'string' ? ex.hint.trim() : '',
          sampleAnswer:
            typeof ex.sampleAnswer === 'string' ? ex.sampleAnswer.trim() : '',
          explanation:
            typeof ex.explanation === 'string' ? ex.explanation.trim() : '',
          recommendedCourseId: target.courseId,
          recommendedLessonId: target.id,
          recommendedLessonTitle: target.title,
        };
      });
  } else if (
    mode === 'lesson-summary' &&
    parsed.lessonSummary &&
    typeof parsed.lessonSummary === 'object'
  ) {
    const rawSum = parsed.lessonSummary as Record<string, unknown>;
    const target = resolveLesson(rawSum.recommendedLessonId);
    lessonSummary = {
      overview: typeof rawSum.overview === 'string' ? rawSum.overview.trim() : '',
      keyTakeaways: Array.isArray(rawSum.keyTakeaways)
        ? rawSum.keyTakeaways
            .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
            .slice(0, 5)
        : [],
      practicePrompt:
        typeof rawSum.practicePrompt === 'string' ? rawSum.practicePrompt.trim() : '',
      modelAnswer:
        typeof rawSum.modelAnswer === 'string' ? rawSum.modelAnswer.trim() : '',
      recommendedCourseId: target.courseId,
      recommendedLessonId: target.id,
      recommendedLessonTitle: target.title,
    };
  } else if (
    mode === 'conversation' &&
    parsed.conversationPractice &&
    typeof parsed.conversationPractice === 'object'
  ) {
    const rawConv = parsed.conversationPractice as Record<string, unknown>;
    const target = resolveLesson(rawConv.recommendedLessonId);
    const checkOptions = Array.isArray(rawConv.checkOptions)
      ? rawConv.checkOptions.slice(0, 4).map((o) => String(o).trim())
      : [];
    const rawIdx =
      typeof rawConv.correctOptionIndex === 'number'
        ? Math.floor(rawConv.correctOptionIndex)
        : 0;

    conversationPractice = {
      scenarioTitle:
        typeof rawConv.scenarioTitle === 'string'
          ? rawConv.scenarioTitle.trim()
          : 'Beginner ISL Dialogue Scenario',
      settingDescription:
        typeof rawConv.settingDescription === 'string'
          ? rawConv.settingDescription.trim()
          : '',
      dialogueTurns: Array.isArray(rawConv.dialogueTurns)
        ? rawConv.dialogueTurns
            .filter((t): t is Record<string, unknown> => Boolean(t) && typeof t === 'object')
            .slice(0, 6)
            .map((t) => ({
              speaker: typeof t.speaker === 'string' ? t.speaker.trim() : 'Speaker',
              message: typeof t.message === 'string' ? t.message.trim() : '',
              etiquetteOrGrammarNote:
                typeof t.etiquetteOrGrammarNote === 'string'
                  ? t.etiquetteOrGrammarNote.trim()
                  : '',
            }))
        : [],
      checkQuestion:
        typeof rawConv.checkQuestion === 'string' ? rawConv.checkQuestion.trim() : '',
      checkOptions,
      correctOptionIndex:
        rawIdx >= 0 && rawIdx < checkOptions.length ? rawIdx : 0,
      checkExplanation:
        typeof rawConv.checkExplanation === 'string'
          ? rawConv.checkExplanation.trim()
          : '',
      recommendedCourseId: target.courseId,
      recommendedLessonId: target.id,
      recommendedLessonTitle: target.title,
    };
  }

  const groundedResources = searchVerifiedReferences(
    validCourse ? validCourse.title : 'greetings alphabet numbers conversation',
    {
      completedLessonIds: input.completedLessonIds,
      courseFilter: validCourse?.id,
      limit: 3,
    },
  );

  return {
    mode,
    title:
      typeof parsed.title === 'string' && parsed.title.trim()
        ? parsed.title.trim()
        : `${courseLabel} Practice`,
    focusLabel:
      typeof parsed.focusLabel === 'string' && parsed.focusLabel.trim()
        ? parsed.focusLabel.trim()
        : courseLabel,
    disclaimer:
      'AI-generated text study practice grounded in ISL Pathway curriculum notes. Existing predefined quizzes and your saved quiz scores remain separate.',
    questions,
    vocabularyItems,
    shortExercises,
    lessonSummary,
    conversationPractice,
    groundedResources,
    model: GEMINI_TUTOR_MODEL,
  };
}
