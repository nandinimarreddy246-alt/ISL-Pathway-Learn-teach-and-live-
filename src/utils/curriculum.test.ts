import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_LESSONS,
  COURSE_CATEGORIES,
  QUIZZES,
  SAMPLE_ASSIGNMENTS,
  calculateCourseProgress,
  calculateOverallProgress,
  computeQuizAverage,
  filterAssignments,
  filterQuizzes,
  getInitials,
  getNextRecommendedLesson,
  scoreQuizAttempt,
} from './curriculum';

test('course catalog includes the four required ISL courses with at least 2 lessons each', () => {
  const titles = COURSE_CATEGORIES.map((c) => c.title);
  assert.deepEqual(titles, [
    'ISL Greetings',
    'ISL Alphabets',
    'ISL Numbers',
    'Everyday ISL Communication',
  ]);
  for (const course of COURSE_CATEGORIES) {
    assert.ok(
      course.lessons.length >= 2,
      `Expected ${course.title} to have at least 2 lessons`,
    );
    for (const lesson of course.lessons) {
      assert.ok(lesson.objectives.length >= 2);
      assert.ok(lesson.explanation.length >= 1);
      assert.equal(lesson.islrtcVideo.status, 'verified');
      assert.ok(lesson.islrtcVideo.embedUrl?.startsWith('https://www.youtube.com/embed/'));
      assert.ok(lesson.islrtcVideo.watchUrl?.startsWith('https://www.youtube.com/watch?v='));
      assert.equal(
        lesson.islrtcVideo.attribution,
        'Educational video source: Indian Sign Language Research and Training Centre (ISLRTC), Government of India, and NCERT, as applicable.',
      );
      if (lesson.islrtcVideo.coverage === 'supplementary') {
        assert.equal(
          lesson.expertMaterialNotice,
          'Additional expert-reviewed learning material will be added.',
        );
      }
    }
  }

  const allWatchUrls = new Set(
    COURSE_CATEGORIES.flatMap((c) =>
      c.lessons.flatMap((l) => [
        l.islrtcVideo.watchUrl,
        ...(l.supplementaryVideos?.map((s) => s.watchUrl) ?? []),
      ]),
    ),
  );
  for (const requiredUrl of [
    'https://www.youtube.com/watch?v=gXFdLnaDJ-I',
    'https://www.youtube.com/watch?v=0emXzSDO61U',
    'https://www.youtube.com/watch?v=duNhCxtsJsA',
    'https://www.youtube.com/watch?v=XO9QJBc_vvA',
    'https://www.youtube.com/watch?v=N9-yOKBxroY',
    'https://www.youtube.com/watch?v=m4S0R9yXulU',
    'https://www.youtube.com/watch?v=5vHmvYA8Z6Q',
  ]) {
    assert.ok(allWatchUrls.has(requiredUrl), `Missing official URL ${requiredUrl}`);
  }
});

test('calculateCourseProgress and calculateOverallProgress compute accurate percentages', () => {
  const greetings = COURSE_CATEGORIES[0];
  const progress = calculateCourseProgress(greetings, [greetings.lessons[0].id]);
  assert.equal(progress.completedCount, 1);
  assert.equal(progress.totalCount, greetings.lessons.length);
  assert.equal(
    progress.percent,
    Math.round((1 / greetings.lessons.length) * 100),
  );

  const overall = calculateOverallProgress([
    greetings.lessons[0].id,
    'nonexistent-lesson-id',
  ]);
  assert.equal(overall.completedCount, 1);
  assert.equal(overall.totalCount, ALL_LESSONS.length);
  assert.equal(overall.percent, Math.round((1 / ALL_LESSONS.length) * 100));
});

test('getNextRecommendedLesson skips completed lessons and prioritizes enrolled courses', () => {
  const rec = getNextRecommendedLesson(['isl-alphabets'], ['alphabets-1']);
  assert.equal(rec.course.id, 'isl-alphabets');
  assert.equal(rec.lesson.id, 'alphabets-2');
});

test('scoreQuizAttempt validates unanswered questions and calculates exact score', () => {
  const quiz = QUIZZES[0];
  const partial = scoreQuizAttempt(quiz.questions, {
    [quiz.questions[0].id]: quiz.questions[0].correctIndex,
  });
  assert.equal(partial.unansweredCount, quiz.questions.length - 1);
  assert.equal(partial.correctCount, 1);

  const allCorrectAnswers: Record<string, number> = {};
  for (const q of quiz.questions) {
    allCorrectAnswers[q.id] = q.correctIndex;
  }
  const full = scoreQuizAttempt(quiz.questions, allCorrectAnswers);
  assert.equal(full.unansweredCount, 0);
  assert.equal(full.scorePercent, 100);
});

test('filterAssignments respects Firestore-backed status records', () => {
  const progress = {
    [SAMPLE_ASSIGNMENTS[0].id]: {
      assignmentId: SAMPLE_ASSIGNMENTS[0].id,
      status: 'Completed' as const,
      reflectionNote: 'Done',
      updatedAtText: 'Dec 17, 2026',
    },
  };
  const completed = filterAssignments(SAMPLE_ASSIGNMENTS, progress, 'Completed');
  const pending = filterAssignments(SAMPLE_ASSIGNMENTS, progress, 'Pending');
  assert.equal(completed.length, 1);
  assert.equal(completed[0].id, SAMPLE_ASSIGNMENTS[0].id);
  assert.equal(pending.length, SAMPLE_ASSIGNMENTS.length - 1);
});

test('filterQuizzes filters by category or returns all', () => {
  assert.equal(filterQuizzes(QUIZZES, 'All').length, QUIZZES.length);
  const greetings = filterQuizzes(QUIZZES, 'ISL Greetings');
  assert.equal(greetings.length, 1);
  assert.equal(greetings[0].category, 'ISL Greetings');
});

test('getInitials generates clean initials from student names', () => {
  assert.equal(getInitials('Ananya Sharma'), 'AS');
  assert.equal(getInitials('Rohan'), 'RO');
  assert.equal(getInitials('   '), 'ST');
});

test('computeQuizAverage computes average across best score per quiz', () => {
  const avg = computeQuizAverage([
    {
      id: 'a1',
      quizId: 'quiz-greetings',
      quizTitle: 'Greetings',
      correctCount: 2,
      totalCount: 3,
      scorePercent: 67,
      completedAtText: 'Dec 17',
    },
    {
      id: 'a2',
      quizId: 'quiz-greetings',
      quizTitle: 'Greetings',
      correctCount: 3,
      totalCount: 3,
      scorePercent: 100,
      completedAtText: 'Dec 17',
    },
    {
      id: 'a3',
      quizId: 'quiz-alphabets',
      quizTitle: 'Alphabets',
      correctCount: 2,
      totalCount: 3,
      scorePercent: 67,
      completedAtText: 'Dec 17',
    },
  ]);
  assert.equal(avg, 84);
  assert.equal(computeQuizAverage([]), null);
});
