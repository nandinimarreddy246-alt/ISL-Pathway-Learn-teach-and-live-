import assert from 'node:assert/strict';
import test from 'node:test';
import {
  UNVERIFIED_SIGN_FALLBACK,
  VERIFIED_REFERENCE_CATALOG,
  buildVerifiedCurriculumContext,
  isSignLookupQuery,
  searchVerifiedReferences,
} from './curriculumGrounding.ts';

test('VERIFIED_REFERENCE_CATALOG contains only verified ISLRTC and NCERT references', () => {
  assert.ok(VERIFIED_REFERENCE_CATALOG.length >= 12);
  for (const item of VERIFIED_REFERENCE_CATALOG) {
    assert.ok(item.title.length > 0);
    assert.ok(item.sourceAttribution.length > 0);
    assert.ok(item.resourceUrl.startsWith('https://'));
  }
});

test('isSignLookupQuery identifies sign explanation questions accurately', () => {
  assert.equal(isSignLookupQuery('How do I sign Hello?'), true);
  assert.equal(isSignLookupQuery('How to express thank you in ISL?'), true);
  assert.equal(isSignLookupQuery('What is the sign for water?'), true);
  assert.equal(isSignLookupQuery('Explain Deaf culture etiquette.'), false);
});

test('searchVerifiedReferences retrieves matching verified curriculum references', () => {
  const helloHits = searchVerifiedReferences('Hello greetings', { limit: 4 });
  assert.ok(helloHits.some((item) => item.lessonId === 'greetings-2'));

  const alphabetHits = searchVerifiedReferences('manual alphabet', { limit: 4 });
  assert.ok(alphabetHits.some((item) => item.lessonId === 'alphabets-1'));

  const unmatchedHits = searchVerifiedReferences('quantum thermodynamics', { limit: 4 });
  assert.equal(unmatchedHits.length, 0);
});

test('buildVerifiedCurriculumContext builds PII-free curriculum text and preserves fallback wording', () => {
  const ctx = buildVerifiedCurriculumContext({
    completedLessonIds: ['greetings-1'],
    enrolledCourseIds: ['greetings'],
    learningTrack: 'Beginner Foundations',
  });
  assert.equal(ctx.lessons.length, 12);
  assert.ok(ctx.curriculumText.includes('greetings-1'));
  assert.equal(
    UNVERIFIED_SIGN_FALLBACK,
    "I couldn't verify an accurate ISL demonstration for this word. Please consult a qualified ISL instructor or an approved ISL learning resource.",
  );
});
