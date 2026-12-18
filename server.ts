import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  GEMINI_TUTOR_MODEL,
  GeminiServiceError,
  type TutorChatMode,
  generateAiPracticeExercise,
  generateTutorReply,
} from './src/server/aiTutorService.ts';
import { verifyFirebaseIdToken } from './src/server/firebaseTokenVerifier.ts';
import { SlidingWindowRateLimiter } from './src/server/rateLimiter.ts';
import type { PracticeMode } from './src/types/isl.ts';
import { ALL_LESSONS, COURSE_CATEGORIES } from './src/utils/curriculum.ts';
import { searchVerifiedReferences } from './src/utils/curriculumGrounding.ts';

interface AuthenticatedRequest extends Request {
  uid?: string;
}

const VALID_LESSON_IDS = new Set(ALL_LESSONS.map((l) => l.id));
const VALID_COURSE_IDS = new Set(COURSE_CATEGORIES.map((c) => c.id));
const VALID_TRACKS = new Set([
  'Beginner Foundations',
  'Conversational ISL',
  'Academic & Workplace',
]);
const VALID_PRACTICE_MODES = new Set<PracticeMode>([
  'mcq',
  'vocabulary',
  'short-exercise',
  'lesson-summary',
  'conversation',
]);

const userRateLimiter = new SlidingWindowRateLimiter({
  maxRequests: 20,
  windowMs: 10 * 60 * 1000,
});

const ipBurstLimiter = new SlidingWindowRateLimiter({
  maxRequests: 12,
  windowMs: 60 * 1000,
});

function sanitizeLearningContext(raw: unknown): {
  completedLessonIds: string[];
  enrolledCourseIds: string[];
  learningTrack?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { completedLessonIds: [], enrolledCourseIds: ['greetings'] };
  }
  const obj = raw as Record<string, unknown>;
  const completedLessonIds = Array.isArray(obj.completedLessonIds)
    ? obj.completedLessonIds
        .filter((id): id is string => typeof id === 'string' && VALID_LESSON_IDS.has(id))
        .slice(0, 30)
    : [];
  const enrolledCourseIds = Array.isArray(obj.enrolledCourseIds)
    ? obj.enrolledCourseIds
        .filter((id): id is string => typeof id === 'string' && VALID_COURSE_IDS.has(id))
        .slice(0, 10)
    : ['greetings'];
  const learningTrack =
    typeof obj.learningTrack === 'string' && VALID_TRACKS.has(obj.learningTrack)
      ? obj.learningTrack
      : undefined;

  return {
    completedLessonIds,
    enrolledCourseIds: enrolledCourseIds.length > 0 ? enrolledCourseIds : ['greetings'],
    learningTrack,
  };
}

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Please sign in with your student account to use the AI Tutor.',
      code: 'AUTH_REQUIRED',
    });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({
      error: 'Authentication token is missing. Please sign in again.',
      code: 'AUTH_REQUIRED',
    });
    return;
  }

  try {
    const claims = await verifyFirebaseIdToken(token);
    req.uid = claims.uid;
    next();
  } catch (err) {
    res.status(401).json({
      error:
        err instanceof Error
          ? err.message
          : 'Could not verify your student session. Please sign in again.',
      code: 'INVALID_AUTH_TOKEN',
    });
  }
}

function enforceAiRateLimit(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const uidKey = `uid:${req.uid ?? 'anon'}`;
  const ipKey = `ip:${req.ip || 'unknown'}`;

  const ipDecision = ipBurstLimiter.check(ipKey);
  if (!ipDecision.allowed) {
    res.setHeader('Retry-After', String(ipDecision.retryAfterSeconds));
    res.status(429).json({
      error: `Too many requests in a short window. Please wait ${ipDecision.retryAfterSeconds} seconds before sending another AI request.`,
      code: 'RATE_LIMITED',
      retryAfterSeconds: ipDecision.retryAfterSeconds,
    });
    return;
  }

  const userDecision = userRateLimiter.check(uidKey);
  if (!userDecision.allowed) {
    res.setHeader('Retry-After', String(userDecision.retryAfterSeconds));
    res.status(429).json({
      error: `You have reached the temporary study session request limit. Please wait ${userDecision.retryAfterSeconds} seconds before trying again.`,
      code: 'RATE_LIMITED',
      retryAfterSeconds: userDecision.retryAfterSeconds,
    });
    return;
  }

  res.setHeader('X-RateLimit-Remaining', String(userDecision.remaining));
  next();
}

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      model: GEMINI_TUTOR_MODEL,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.get(
    '/api/ai-tutor/references',
    requireFirebaseAuth,
    (req: AuthenticatedRequest, res) => {
      const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : '';
      const courseFilter =
        typeof req.query.courseId === 'string' && VALID_COURSE_IDS.has(req.query.courseId)
          ? req.query.courseId
          : undefined;
      const results = searchVerifiedReferences(q, { courseFilter, limit: 8 });
      res.json({ results });
    },
  );

  app.post(
    '/api/ai-tutor/chat',
    requireFirebaseAuth,
    enforceAiRateLimit,
    async (req: AuthenticatedRequest, res) => {
      const body = req.body as Record<string, unknown> | undefined;
      const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
      if (!rawMessage || rawMessage.length > 1000) {
        res.status(400).json({
          error: 'Please enter a question between 1 and 1000 characters.',
          code: 'INVALID_MESSAGE',
        });
        return;
      }

      const mode: TutorChatMode =
        body?.mode === 'explain-sign' ||
        body?.mode === 'grammar' ||
        body?.mode === 'revision' ||
        body?.mode === 'etiquette'
          ? body.mode
          : 'tutor';

      const history = Array.isArray(body?.history)
        ? body.history
            .filter(
              (item): item is { role: 'user' | 'assistant'; text: string } =>
                Boolean(item) &&
                typeof item === 'object' &&
                ((item as Record<string, unknown>).role === 'user' ||
                  (item as Record<string, unknown>).role === 'assistant') &&
                typeof (item as Record<string, unknown>).text === 'string',
            )
            .slice(-6)
            .map((item) => ({
              role: item.role,
              text: item.text.trim().slice(0, 600),
            }))
        : [];

      const context = sanitizeLearningContext(body?.learningContext);

      try {
        const reply = await generateTutorReply({
          message: rawMessage,
          mode,
          history,
          completedLessonIds: context.completedLessonIds,
          enrolledCourseIds: context.enrolledCourseIds,
          learningTrack: context.learningTrack,
        });
        res.json(reply);
      } catch (err) {
        if (err instanceof GeminiServiceError) {
          res.status(err.statusCode).json({
            error: err.message,
            code: err.code,
          });
          return;
        }
        res.status(500).json({
          error: 'Unexpected error while generating AI Tutor response.',
          code: 'INTERNAL_ERROR',
        });
      }
    },
  );

  app.post(
    '/api/ai-tutor/practice',
    requireFirebaseAuth,
    enforceAiRateLimit,
    async (req: AuthenticatedRequest, res) => {
      const body = req.body as Record<string, unknown> | undefined;
      const practiceMode: PracticeMode =
        typeof body?.practiceMode === 'string' &&
        VALID_PRACTICE_MODES.has(body.practiceMode as PracticeMode)
          ? (body.practiceMode as PracticeMode)
          : 'mcq';

      const focusCourseId =
        typeof body?.focusCourseId === 'string' && VALID_COURSE_IDS.has(body.focusCourseId)
          ? body.focusCourseId
          : 'recommended';
      const questionCount =
        typeof body?.questionCount === 'number' && Number.isFinite(body.questionCount)
          ? Math.max(3, Math.min(5, Math.round(body.questionCount)))
          : 4;
      const context = sanitizeLearningContext(body?.learningContext);

      try {
        const practiceSet = await generateAiPracticeExercise({
          practiceMode,
          focusCourseId,
          questionCount,
          completedLessonIds: context.completedLessonIds,
          enrolledCourseIds: context.enrolledCourseIds,
          learningTrack: context.learningTrack,
        });
        res.json(practiceSet);
      } catch (err) {
        if (err instanceof GeminiServiceError) {
          res.status(err.statusCode).json({
            error: err.message,
            code: err.code,
          });
          return;
        }
        res.status(500).json({
          error: 'Unexpected error while generating AI practice activity.',
          code: 'INTERNAL_ERROR',
        });
      }
    },
  );

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ISL Pathway server listening on http://localhost:${port}`);
  });
}

if (process.env.VITEST_OR_TEST_NO_LISTEN !== 'true') {
  void startServer();
}
