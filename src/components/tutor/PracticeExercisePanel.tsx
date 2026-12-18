import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Eye,
  Loader2,
  MessageSquare,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { requestAiPracticeSet } from '../../services/aiTutorClient';
import type { AiPracticeSet, PracticeMode } from '../../types/isl';
import { COURSE_CATEGORIES } from '../../utils/curriculum';

interface PracticeExercisePanelProps {
  user: User | null;
  completedLessonIds: string[];
  enrolledCourseIds: string[];
  learningTrack?: string;
  autoTriggerNonce?: number;
  onOpenLesson: (courseId: string, lessonId: string) => void;
  onRecordPracticeGenerated?: (focusLabel: string) => void;
}

const PRACTICE_MODES: Array<{ id: PracticeMode; label: string }> = [
  { id: 'mcq', label: 'Multiple-Choice Questions' },
  { id: 'vocabulary', label: 'Vocabulary Revision' },
  { id: 'short-exercise', label: 'Short Practice Exercises' },
  { id: 'lesson-summary', label: 'Lesson Summaries' },
  { id: 'conversation', label: 'Beginner Practice Conversations' },
];

export function PracticeExercisePanel({
  user,
  completedLessonIds,
  enrolledCourseIds,
  learningTrack,
  autoTriggerNonce = 0,
  onOpenLesson,
  onRecordPracticeGenerated,
}: PracticeExercisePanelProps) {
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('mcq');
  const [focusCourseId, setFocusCourseId] = useState<string>('recommended');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [practiceSet, setPracticeSet] = useState<AiPracticeSet | null>(null);

  // Student interaction states
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedItems, setRevealedItems] = useState<Record<string, boolean>>({});
  const [shortDrafts, setShortDrafts] = useState<Record<string, string>>({});
  const [summaryDraft, setSummaryDraft] = useState('');
  const [summaryRevealed, setSummaryRevealed] = useState(false);
  const [conversationChoice, setConversationChoice] = useState<number | null>(null);

  const runGeneration = async (
    overrideMode?: PracticeMode,
    overrideCourse?: string,
  ) => {
    setLoading(true);
    setError(null);
    const chosenMode = overrideMode ?? practiceMode;
    const chosenCourse = overrideCourse ?? focusCourseId;

    try {
      const result = await requestAiPracticeSet({
        user,
        practiceMode: chosenMode,
        focusCourseId: chosenCourse,
        questionCount: 4,
        completedLessonIds,
        enrolledCourseIds,
        learningTrack,
      });
      setPracticeSet(result);
      setSelectedAnswers({});
      setRevealedItems({});
      setShortDrafts({});
      setSummaryDraft('');
      setSummaryRevealed(false);
      setConversationChoice(null);
      onRecordPracticeGenerated?.(`${chosenMode}: ${result.focusLabel}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not generate practice materials right now.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoTriggerNonce > 0) {
      setPracticeMode('mcq');
      setFocusCourseId('recommended');
      void runGeneration('mcq', 'recommended');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoTriggerNonce]);

  const answeredCount = practiceSet
    ? practiceSet.questions.filter((q) => typeof selectedAnswers[q.id] === 'number')
        .length
    : 0;
  const correctCount = practiceSet
    ? practiceSet.questions.filter(
        (q) => selectedAnswers[q.id] === q.correctIndex,
      ).length
    : 0;

  return (
    <div className="space-y-4">
      {/* Practice Generator Controls */}
      <div className="bg-white border border-[#EAE6F3] rounded-2xl p-5 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#1E1B2E]">
            AI Practice Generator
          </h3>
          <p className="text-xs text-[#5B5470] mt-0.5 leading-relaxed">
            Request multiple-choice questions, vocabulary revision, short exercises, lesson summaries, or beginner practice conversations without overwriting predefined quizzes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="practice-mode-select"
              className="block text-xs font-medium text-[#5B5470] mb-1"
            >
              Practice Format
            </label>
            <select
              id="practice-mode-select"
              value={practiceMode}
              onChange={(e) => setPracticeMode(e.target.value as PracticeMode)}
              disabled={loading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] focus:border-[#6D28D9] focus:outline-none min-h-[42px]"
            >
              {PRACTICE_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="practice-focus-select"
              className="block text-xs font-medium text-[#5B5470] mb-1"
            >
              Course Focus
            </label>
            <select
              id="practice-focus-select"
              value={focusCourseId}
              onChange={(e) => setFocusCourseId(e.target.value)}
              disabled={loading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] focus:border-[#6D28D9] focus:outline-none min-h-[42px]"
            >
              <option value="recommended">Recommended based on my progress</option>
              {COURSE_CATEGORIES.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void runGeneration()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-medium transition-colors min-h-[42px] whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Generating...</span>
              </>
            ) : practiceSet ? (
              <>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Generate New Practice</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Generate Practice</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!practiceSet && !loading && !error && (
        <div className="bg-white border border-[#EAE6F3] rounded-2xl p-8 text-center space-y-2 shadow-sm">
          <Sparkles className="w-6 h-6 text-[#6D28D9] mx-auto" aria-hidden="true" />
          <p className="text-sm font-medium text-[#1E1B2E]">
            Choose a practice format to begin
          </p>
          <p className="text-xs text-[#5B5470] max-w-md mx-auto leading-relaxed">
            Every exercise provides answers and explanations after your attempt, grounded in your ISL Pathway lessons.
          </p>
        </div>
      )}

      {practiceSet && (
        <div className="space-y-4">
          <div className="bg-white border border-[#EAE6F3] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div>
              <p className="text-xs font-medium text-[#6D28D9]">
                {practiceSet.focusLabel} · Model: {practiceSet.model}
              </p>
              <h4 className="text-base font-semibold text-[#1E1B2E] mt-0.5">
                {practiceSet.title}
              </h4>
              <p className="text-xs text-[#5B5470] mt-1">{practiceSet.disclaimer}</p>
            </div>

            {practiceSet.mode === 'mcq' && practiceSet.questions.length > 0 && (
              <div className="text-right">
                <p className="text-xs text-[#5B5470]">Practice Score</p>
                <p className="text-lg font-semibold text-[#1E1B2E] font-mono tabular-nums">
                  {correctCount}/{practiceSet.questions.length}
                  <span className="text-xs font-normal text-[#5B5470] ml-1">
                    ({answeredCount} answered)
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* 1. Multiple-Choice Questions */}
          {practiceSet.mode === 'mcq' &&
            practiceSet.questions.map((question, qIdx) => {
              const chosen = selectedAnswers[question.id];
              const hasAnswered = typeof chosen === 'number';
              const isCorrect = chosen === question.correctIndex;

              return (
                <section
                  key={question.id}
                  className="bg-white border border-[#EAE6F3] rounded-2xl p-5 space-y-3.5 shadow-sm"
                >
                  <p className="text-sm font-semibold text-[#1E1B2E] leading-snug">
                    <span className="font-mono tabular-nums text-[#6D28D9] mr-1.5">
                      Q{qIdx + 1}.
                    </span>
                    {question.prompt}
                  </p>

                  <div className="space-y-2">
                    {question.options.map((option, optIdx) => {
                      const isPicked = chosen === optIdx;
                      const isRightOption = optIdx === question.correctIndex;
                      let optionStyle =
                        'border-[#DDD6EB] bg-white hover:bg-[#FAF9FC] text-[#1E1B2E]';
                      if (hasAnswered) {
                        if (isRightOption) {
                          optionStyle =
                            'border-emerald-300 bg-emerald-50 text-emerald-950';
                        } else if (isPicked) {
                          optionStyle = 'border-rose-300 bg-rose-50 text-rose-950';
                        } else {
                          optionStyle =
                            'border-[#EAE6F3] bg-[#FAF9FC] text-[#7C7494]';
                        }
                      }

                      return (
                        <button
                          key={`${question.id}-opt-${optIdx}`}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [question.id]: optIdx,
                            }))
                          }
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm transition-colors flex items-center justify-between gap-2 ${optionStyle}`}
                        >
                          <span>{option}</span>
                          {hasAnswered && isRightOption && (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-700 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {hasAnswered && isPicked && !isRightOption && (
                            <XCircle
                              className="w-4 h-4 text-rose-700 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {hasAnswered && (
                    <div
                      className={`p-3.5 rounded-xl border text-xs leading-relaxed space-y-2 ${
                        isCorrect
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : 'bg-[#FAF9FC] border-[#EAE6F3] text-[#1E1B2E]'
                      }`}
                    >
                      <p className="font-semibold">
                        {isCorrect ? 'Correct!' : 'Explanation:'}{' '}
                        <span className="font-normal">{question.explanation}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLesson(
                            question.recommendedCourseId,
                            question.recommendedLessonId,
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6]"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Revise: {question.recommendedLessonTitle}</span>
                      </button>
                    </div>
                  )}
                </section>
              );
            })}

          {/* 2. Vocabulary Revision */}
          {practiceSet.mode === 'vocabulary' &&
            practiceSet.vocabularyItems.map((item) => {
              const isRevealed = Boolean(revealedItems[item.id]);
              return (
                <section
                  key={item.id}
                  className="bg-white border border-[#EAE6F3] rounded-2xl p-5 space-y-3 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h5 className="text-base font-semibold text-[#1E1B2E]">
                        {item.term}
                      </h5>
                      <p className="text-xs text-[#5B5470] mt-1 leading-relaxed">
                        {item.contextNote}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLesson(item.recommendedCourseId, item.recommendedLessonId)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6] whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.recommendedLessonTitle}</span>
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] space-y-2.5">
                    <p className="text-xs font-medium text-[#1E1B2E]">
                      Self-Check: {item.selfCheckPrompt}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedItems((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD6EB] bg-white hover:bg-[#F5F3FA] text-xs font-medium text-[#6D28D9]"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isRevealed ? 'Hide Explanation' : 'Reveal Answer & Reference'}</span>
                    </button>

                    {isRevealed && (
                      <p className="text-xs text-[#1E1B2E]/90 leading-relaxed pt-1 border-t border-[#EAE6F3]">
                        {item.verifiedAnswer}
                      </p>
                    )}
                  </div>
                </section>
              );
            })}

          {/* 3. Short Practice Exercises */}
          {practiceSet.mode === 'short-exercise' &&
            practiceSet.shortExercises.map((ex, idx) => {
              const isRevealed = Boolean(revealedItems[ex.id]);
              return (
                <section
                  key={ex.id}
                  className="bg-white border border-[#EAE6F3] rounded-2xl p-5 space-y-3 shadow-sm"
                >
                  <p className="text-sm font-semibold text-[#1E1B2E]">
                    Exercise {idx + 1}: {ex.prompt}
                  </p>
                  <p className="text-xs text-[#5B5470]">Hint: {ex.hint}</p>

                  <textarea
                    rows={3}
                    value={shortDrafts[ex.id] ?? ''}
                    onChange={(e) =>
                      setShortDrafts((prev) => ({ ...prev, [ex.id]: e.target.value }))
                    }
                    placeholder="Write your short practice response before checking the explanation..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedItems((prev) => ({ ...prev, [ex.id]: true }))
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-medium"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Check & Reveal Explanation</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenLesson(ex.recommendedCourseId, ex.recommendedLessonId)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6]"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Open {ex.recommendedLessonTitle}</span>
                    </button>
                  </div>

                  {isRevealed && (
                    <div className="p-4 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] text-xs space-y-2 leading-relaxed">
                      <p className="font-semibold text-[#1E1B2E]">
                        Sample Response:{' '}
                        <span className="font-normal">{ex.sampleAnswer}</span>
                      </p>
                      <p className="text-[#5B5470]">{ex.explanation}</p>
                    </div>
                  )}
                </section>
              );
            })}

          {/* 4. Lesson Summary */}
          {practiceSet.mode === 'lesson-summary' && practiceSet.lessonSummary && (
            <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 space-y-4 shadow-sm">
              <p className="text-sm text-[#1E1B2E]/90 leading-relaxed">
                {practiceSet.lessonSummary.overview}
              </p>

              <div className="space-y-2">
                <h5 className="text-xs font-semibold text-[#6D28D9]">
                  Key Revision Takeaways
                </h5>
                <ul className="space-y-1.5 text-xs text-[#1E1B2E]/90">
                  {practiceSet.lessonSummary.keyTakeaways.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-[#6D28D9] mt-1.5 shrink-0"
                      />
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] space-y-3">
                <p className="text-xs font-semibold text-[#1E1B2E]">
                  Quick Check: {practiceSet.lessonSummary.practicePrompt}
                </p>
                <textarea
                  rows={2}
                  value={summaryDraft}
                  onChange={(e) => setSummaryDraft(e.target.value)}
                  placeholder="Jot down your answer..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] focus:border-[#6D28D9] focus:outline-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSummaryRevealed(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-medium"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reveal Model Answer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLesson(
                        practiceSet.lessonSummary!.recommendedCourseId,
                        practiceSet.lessonSummary!.recommendedLessonId,
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6]"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      Open {practiceSet.lessonSummary.recommendedLessonTitle}
                    </span>
                  </button>
                </div>

                {summaryRevealed && (
                  <p className="text-xs text-[#1E1B2E]/90 leading-relaxed pt-2 border-t border-[#EAE6F3]">
                    <span className="font-semibold">Model Answer: </span>
                    {practiceSet.lessonSummary.modelAnswer}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* 5. Beginner Practice Conversation */}
          {practiceSet.mode === 'conversation' &&
            practiceSet.conversationPractice && (
              <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-start gap-2.5">
                  <MessageSquare
                    className="w-5 h-5 text-[#6D28D9] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h5 className="text-base font-semibold text-[#1E1B2E]">
                      {practiceSet.conversationPractice.scenarioTitle}
                    </h5>
                    <p className="text-xs text-[#5B5470] mt-1 leading-relaxed">
                      {practiceSet.conversationPractice.settingDescription}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {practiceSet.conversationPractice.dialogueTurns.map(
                    (turn, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] space-y-1"
                      >
                        <p className="text-xs font-semibold text-[#6D28D9]">
                          {turn.speaker}
                        </p>
                        <p className="text-sm text-[#1E1B2E]">{turn.message}</p>
                        <p className="text-[11px] text-[#5B5470]">
                          Note: {turn.etiquetteOrGrammarNote}
                        </p>
                      </div>
                    ),
                  )}
                </div>

                {practiceSet.conversationPractice.checkOptions.length > 0 && (
                  <div className="pt-3 border-t border-[#EAE6F3] space-y-3">
                    <p className="text-sm font-semibold text-[#1E1B2E]">
                      Comprehension Check:{' '}
                      {practiceSet.conversationPractice.checkQuestion}
                    </p>
                    <div className="space-y-2">
                      {practiceSet.conversationPractice.checkOptions.map(
                        (opt, idx) => {
                          const answered = conversationChoice !== null;
                          const isRight =
                            idx ===
                            practiceSet.conversationPractice!.correctOptionIndex;
                          const isPicked = conversationChoice === idx;
                          let style =
                            'border-[#DDD6EB] bg-white hover:bg-[#FAF9FC] text-[#1E1B2E]';
                          if (answered) {
                            if (isRight) {
                              style =
                                'border-emerald-300 bg-emerald-50 text-emerald-950';
                            } else if (isPicked) {
                              style = 'border-rose-300 bg-rose-50 text-rose-950';
                            } else {
                              style = 'border-[#EAE6F3] bg-[#FAF9FC] text-[#7C7494]';
                            }
                          }

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setConversationChoice(idx)}
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        },
                      )}
                    </div>

                    {conversationChoice !== null && (
                      <div className="p-3.5 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] text-xs space-y-2">
                        <p className="text-[#1E1B2E] leading-relaxed">
                          <span className="font-semibold">Explanation: </span>
                          {practiceSet.conversationPractice.checkExplanation}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenLesson(
                              practiceSet.conversationPractice!.recommendedCourseId,
                              practiceSet.conversationPractice!.recommendedLessonId,
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6]"
                        >
                          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            Revise:{' '}
                            {practiceSet.conversationPractice.recommendedLessonTitle}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}
        </div>
      )}
    </div>
  );
}
