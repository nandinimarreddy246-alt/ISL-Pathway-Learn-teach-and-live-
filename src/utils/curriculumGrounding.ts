import type {
  CourseCategory,
  LessonItem,
  VerifiedReferenceItem,
} from '../types/isl.ts';
import { ALL_LESSONS, COURSE_CATEGORIES } from './curriculum.ts';

export const UNVERIFIED_SIGN_FALLBACK =
  "I couldn't verify an accurate ISL demonstration for this word. Please consult a qualified ISL instructor or an approved ISL learning resource.";

const TOPIC_SYNONYMS: Record<string, string[]> = {
  hello: ['greeting', 'greetings', 'salutation', 'salutations', 'namaste', 'hi'],
  namaste: ['greeting', 'greetings', 'salutations'],
  hi: ['greeting', 'greetings', 'salutations'],
  alphabet: ['alphabets', 'fingerspelling', 'manual', 'letter', 'letters', 'abc', 'name', 'names'],
  alphabets: ['alphabet', 'fingerspelling', 'manual', 'letter', 'letters', 'abc'],
  fingerspell: ['fingerspelling', 'alphabet', 'manual', 'names', 'pacing', 'rhythm'],
  fingerspelling: ['alphabet', 'alphabets', 'manual', 'names', 'pacing', 'rhythm'],
  number: ['numbers', 'count', 'counting', 'digit', 'digits', 'time', 'date', 'dates', 'currency', 'phone'],
  numbers: ['number', 'count', 'counting', 'digit', 'digits', 'time', 'date', 'dates', 'currency', 'phone'],
  etiquette: ['deaf', 'culture', 'attention', 'respectful', 'visual'],
  culture: ['deaf', 'etiquette', 'attention', 'wrapping'],
  deaf: ['culture', 'etiquette', 'attention', 'visual'],
  introduce: ['introducing', 'introduction', 'initiating', 'conversation', 'closing'],
  introduction: ['introducing', 'initiating', 'conversation', 'greetings'],
  question: ['questions', 'wh-questions', 'yes/no', 'sustaining', 'conversation'],
  questions: ['question', 'wh-questions', 'yes/no', 'sustaining', 'conversation'],
  grammar: ['questions', 'structure', 'non-manual', 'facial', 'sustaining'],
  facial: ['non-manual', 'expression', 'grammar', 'sustaining'],
  dialogue: ['conversation', 'campus', 'family', 'community', 'sharing'],
};

function buildVerifiedReferenceCatalog(
  courses: CourseCategory[],
): VerifiedReferenceItem[] {
  const items: VerifiedReferenceItem[] = [];
  const seen = new Set<string>();

  for (const course of courses) {
    for (const lesson of course.lessons) {
      const primary = lesson.islrtcVideo;
      if (primary.status === 'verified' && primary.watchUrl) {
        const key = `${lesson.id}:primary:${primary.watchUrl}`;
        if (!seen.has(key)) {
          seen.add(key);
          items.push({
            id: `ref-${lesson.id}-primary`,
            title: primary.title,
            coverage: primary.coverage === 'supplementary' ? 'supplementary' : 'direct',
            sourceAttribution: primary.expectedSource,
            courseId: course.id,
            courseTitle: course.title,
            lessonId: lesson.id,
            lessonNumber: lesson.lessonNumber,
            lessonTitle: lesson.title,
            summary: primary.referenceNote,
            resourceUrl: primary.watchUrl,
          });
        }
      }

      if (lesson.additionalResources) {
        lesson.additionalResources.forEach((res, idx) => {
          if (res.url) {
            items.push({
              id: `ref-${lesson.id}-res-${idx}`,
              title: res.title,
              coverage: 'official-portal',
              sourceAttribution: res.source,
              courseId: course.id,
              courseTitle: course.title,
              lessonId: lesson.id,
              lessonNumber: lesson.lessonNumber,
              lessonTitle: lesson.title,
              summary: res.description,
              resourceUrl: res.url,
            });
          }
        });
      }
    }
  }

  return items;
}

export const VERIFIED_REFERENCE_CATALOG: VerifiedReferenceItem[] =
  buildVerifiedReferenceCatalog(COURSE_CATEGORIES);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

function expandTokens(tokens: string[]): string[] {
  const expanded = new Set<string>(tokens);
  for (const token of tokens) {
    const synonyms = TOPIC_SYNONYMS[token];
    if (synonyms) {
      for (const syn of synonyms) {
        expanded.add(syn);
      }
    }
  }
  return Array.from(expanded);
}

export function isSignLookupQuery(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    /\bhow\s+(?:to|(?:do|can)\s+(?:i|you|we))\s+(?:sign|express)\b/.test(lower) ||
    /\bsign\s+for\b/.test(lower) ||
    /\bexplain\s+(?:the\s+)?sign\b/.test(lower)
  );
}

export function searchVerifiedReferences(
  rawQuery: string,
  options?: {
    completedLessonIds?: string[];
    limit?: number;
    courseFilter?: string;
  },
): VerifiedReferenceItem[] {
  const limitCount = Math.max(1, Math.min(options?.limit ?? 4, 12));
  const queryText = rawQuery.trim().toLowerCase();
  const basePool = options?.courseFilter
    ? VERIFIED_REFERENCE_CATALOG.filter((item) => item.courseId === options.courseFilter)
    : VERIFIED_REFERENCE_CATALOG;

  if (!queryText) {
    const seenUrls = new Set<string>();
    const defaults: VerifiedReferenceItem[] = [];
    for (const item of basePool) {
      if (item.coverage === 'direct' && !seenUrls.has(item.resourceUrl)) {
        seenUrls.add(item.resourceUrl);
        defaults.push(item);
      }
      if (defaults.length >= limitCount) break;
    }
    return defaults;
  }

  const tokens = tokenize(queryText);
  const expandedTokens = expandTokens(tokens);
  const completedSet = new Set(options?.completedLessonIds ?? []);

  const scored = basePool
    .map((item) => {
      const lessonObj = ALL_LESSONS.find((l) => l.id === item.lessonId);
      const primaryText =
        `${item.title} ${item.lessonTitle} ${item.courseTitle}`.toLowerCase();
      const bodyText =
        `${item.summary} ${lessonObj?.introduction ?? ''} ${lessonObj?.objectives.join(' ') ?? ''} ${lessonObj?.explanation.join(' ') ?? ''}`.toLowerCase();

      let score = 0;
      for (const token of tokens) {
        if (primaryText.includes(token)) score += 6;
        else if (bodyText.includes(token)) score += 3;
      }

      for (const syn of expandedTokens) {
        if (tokens.includes(syn)) continue;
        if (primaryText.includes(syn)) score += 3;
        else if (bodyText.includes(syn)) score += 1.5;
      }

      if (score > 0) {
        if (item.coverage === 'direct') score += 2.5;
        else if (item.coverage === 'supplementary') score += 1;
        if (!completedSet.has(item.lessonId)) score += 0.5;
      }

      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  const deduped: VerifiedReferenceItem[] = [];
  const seenKeys = new Set<string>();
  for (const entry of scored) {
    const key = `${entry.item.resourceUrl}:${entry.item.lessonId}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      deduped.push(entry.item);
    }
    if (deduped.length >= limitCount) break;
  }

  return deduped;
}

export function buildVerifiedCurriculumContext(params: {
  completedLessonIds: string[];
  enrolledCourseIds: string[];
  learningTrack?: string;
  focusCourseId?: string;
}): {
  curriculumText: string;
  lessons: LessonItem[];
} {
  const completedSet = new Set(params.completedLessonIds);
  const enrolledSet = new Set(params.enrolledCourseIds);

  const relevantCourses = params.focusCourseId
    ? COURSE_CATEGORIES.filter((c) => c.id === params.focusCourseId)
    : COURSE_CATEGORIES;

  const lines: string[] = [
    `Student Track: ${params.learningTrack ?? 'Beginner Foundations'}`,
    `Enrolled Course IDs: ${
      params.enrolledCourseIds.length > 0
        ? params.enrolledCourseIds.join(', ')
        : 'greetings'
    }`,
    `Completed Lesson IDs (${completedSet.size}/${ALL_LESSONS.length}): ${
      completedSet.size > 0 ? Array.from(completedSet).join(', ') : 'none yet'
    }`,
    '',
    'APPROVED ISL PATHWAY CURRICULUM & VERIFIED REFERENCE NOTES (TEXT):',
    'Note: The curriculum stores structured text notes plus external links to official ISLRTC & NCERT video lessons (it does NOT contain frame-by-frame handshape/movement transcriptions for arbitrary vocabulary signs).',
  ];

  const collectedLessons: LessonItem[] = [];

  for (const course of relevantCourses) {
    lines.push(
      `Course [${course.id}] "${course.title}" (${course.level}, enrolled=${enrolledSet.has(course.id)}): ${course.description}`,
    );
    for (const lesson of course.lessons) {
      collectedLessons.push(lesson);
      const isDone = completedSet.has(lesson.id);
      lines.push(
        `  - Lesson [${lesson.id}] (#${lesson.lessonNumber}, completed=${isDone}): "${lesson.title}" | Intro: ${lesson.introduction ?? ''} | Objectives: ${lesson.objectives.join('; ')} | Summary: ${lesson.explanation.join(' ')} | Primary Reference: ${lesson.islrtcVideo.title} (${lesson.islrtcVideo.coverage}; ${lesson.islrtcVideo.expectedSource})${lesson.expertMaterialNotice ? ` | Notice: ${lesson.expertMaterialNotice}` : ''}`,
      );
      if (lesson.additionalResources?.length) {
        for (const res of lesson.additionalResources) {
          lines.push(`    * Official Resource: ${res.title} (${res.url ?? ''}) — ${res.description}`);
        }
      }
    }
  }

  return {
    curriculumText: lines.join('\n'),
    lessons: collectedLessons,
  };
}
