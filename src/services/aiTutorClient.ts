import type { User } from 'firebase/auth';
import type {
  AiPracticeSet,
  PracticeMode,
  TutorResponsePayload,
} from '../types/isl';

export type TutorChatMode =
  | 'tutor'
  | 'explain-sign'
  | 'grammar'
  | 'revision'
  | 'etiquette';

export interface TutorApiClientError extends Error {
  status?: number;
  code?: string;
  retryAfterSeconds?: number;
}

async function getBearerHeaders(user: User | null): Promise<Record<string, string>> {
  if (!user) {
    const err: TutorApiClientError = new Error(
      'Please sign in with your student account to use the AI Tutor.',
    );
    err.status = 401;
    err.code = 'AUTH_REQUIRED';
    throw err;
  }

  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    code?: string;
    retryAfterSeconds?: number;
  } & T;

  if (!response.ok) {
    const err: TutorApiClientError = new Error(
      payload.error || `Request failed with status ${response.status}.`,
    );
    err.status = response.status;
    err.code = payload.code;
    err.retryAfterSeconds = payload.retryAfterSeconds;
    throw err;
  }

  return payload;
}

export async function sendTutorMessage(params: {
  user: User | null;
  message: string;
  mode: TutorChatMode;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  completedLessonIds: string[];
  enrolledCourseIds: string[];
  learningTrack?: string;
}): Promise<TutorResponsePayload> {
  const headers = await getBearerHeaders(params.user);
  const response = await fetch('/api/ai-tutor/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message: params.message,
      mode: params.mode,
      history: params.history,
      learningContext: {
        completedLessonIds: params.completedLessonIds,
        enrolledCourseIds: params.enrolledCourseIds,
        learningTrack: params.learningTrack,
      },
    }),
  });

  return parseJsonOrThrow<TutorResponsePayload>(response);
}

export async function requestAiPracticeSet(params: {
  user: User | null;
  practiceMode: PracticeMode;
  focusCourseId: string;
  questionCount?: number;
  completedLessonIds: string[];
  enrolledCourseIds: string[];
  learningTrack?: string;
}): Promise<AiPracticeSet> {
  const headers = await getBearerHeaders(params.user);
  const response = await fetch('/api/ai-tutor/practice', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      practiceMode: params.practiceMode,
      focusCourseId: params.focusCourseId,
      questionCount: params.questionCount ?? 4,
      learningContext: {
        completedLessonIds: params.completedLessonIds,
        enrolledCourseIds: params.enrolledCourseIds,
        learningTrack: params.learningTrack,
      },
    }),
  });

  return parseJsonOrThrow<AiPracticeSet>(response);
}

export async function fetchTutorServerHealth(): Promise<{
  ok: boolean;
  model: string;
  geminiConfigured: boolean;
}> {
  const response = await fetch('/api/health');
  return parseJsonOrThrow(response);
}
