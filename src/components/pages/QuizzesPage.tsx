import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  CircleDashed,
  Clock,
  HelpCircle,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { QuizItem } from '../../types/isl';
import {
  COURSE_CATEGORIES,
  QUIZZES,
  filterQuizzes,
  scoreQuizAttempt,
} from '../../utils/curriculum';

export function QuizzesPage() {
  const { quizAttempts, submitQuizAttempt } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeQuiz, setActiveQuiz] = useState<QuizItem | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [submittedScore, setSubmittedScore] = useState<{
    correctCount: number;
    totalCount: number;
    scorePercent: number;
  } | null>(null);
  const [savingScore, setSavingScore] = useState(false);

  const categories = [
    'All',
    'Beginner Foundations',
    ...COURSE_CATEGORIES.map((c) => c.title),
  ];
  const quizzes = filterQuizzes(QUIZZES, selectedCategory);

  const startQuiz = (quiz: QuizItem) => {
    setActiveQuiz(quiz);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setCheckedQuestions({});
    setValidationMsg(null);
    setSubmittedScore(null);
  };

  const getLatestScore = (quizId: string): number | null => {
    const match = quizAttempts.find((a) => a.quizId === quizId);
    return match ? match.scorePercent : null;
  };

  if (activeQuiz) {
    const question = activeQuiz.questions[currentIndex];
    const selectedOption = selectedAnswers[question.id];
    const isChecked = Boolean(checkedQuestions[question.id]);

    const handleSelectOption = (optionIndex: number) => {
      if (submittedScore || isChecked) return;
      setValidationMsg(null);
      setSelectedAnswers((prev) => ({
        ...prev,
        [question.id]: optionIndex,
      }));
    };

    const handleCheckAnswer = () => {
      if (typeof selectedOption !== 'number') {
        setValidationMsg('Please choose one answer option before checking.');
        return;
      }
      setValidationMsg(null);
      setCheckedQuestions((prev) => ({
        ...prev,
        [question.id]: true,
      }));
    };

    const handleFinishQuiz = async () => {
      const result = scoreQuizAttempt(activeQuiz.questions, selectedAnswers);
      if (result.unansweredCount > 0) {
        setValidationMsg(
          `Please answer all questions before submitting (${result.unansweredCount} remaining).`,
        );
        return;
      }
      setValidationMsg(null);
      setSavingScore(true);
      try {
        await submitQuizAttempt({
          quizId: activeQuiz.id,
          quizTitle: activeQuiz.title,
          correctCount: result.correctCount,
          totalCount: result.totalCount,
          scorePercent: result.scorePercent,
        });
        setSubmittedScore({
          correctCount: result.correctCount,
          totalCount: result.totalCount,
          scorePercent: result.scorePercent,
        });
      } catch {
        setValidationMsg('Could not save your quiz score to Firestore. Please retry.');
      } finally {
        setSavingScore(false);
      }
    };

    if (submittedScore) {
      return (
        <div className="space-y-6 max-w-3xl">
          <div className="bg-white border border-[#EAE6F3] rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EAE6F3]">
              <div>
                <p className="text-xs font-medium text-[#6D28D9] mb-1">
                  {activeQuiz.category} · Score Recorded in Firestore
                </p>
                <h2 className="text-2xl font-semibold text-[#1E1B2E]">
                  {activeQuiz.title} — Results
                </h2>
              </div>

              <div className="text-right">
                <p className="text-3xl font-bold text-[#6D28D9] font-mono tabular-nums">
                  {submittedScore.scorePercent}%
                </p>
                <p className="text-xs text-[#5B5470] tabular-nums">
                  {submittedScore.correctCount} of {submittedScore.totalCount} correct
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#EAE6F3] my-4">
              {activeQuiz.questions.map((q, idx) => {
                const chosen = selectedAnswers[q.id];
                const correct = chosen === q.correctIndex;
                return (
                  <div key={q.id} className="py-5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-[#1E1B2E]">
                        {idx + 1}. {q.prompt}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                          correct ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {correct ? (
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                        )}
                        {correct ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>
                    <p className="text-xs text-[#5B5470]">
                      Your answer: <span className="font-medium text-[#1E1B2E]">{q.options[chosen]}</span>
                      {!correct && (
                        <>
                          {' · '}Correct answer:{' '}
                          <span className="font-medium text-emerald-700">
                            {q.options[q.correctIndex]}
                          </span>
                        </>
                      )}
                    </p>
                    <p className="text-xs sm:text-sm text-[#5B5470] leading-relaxed bg-[#FAF9FC] border border-[#EAE6F3] rounded-xl p-3">
                      {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EAE6F3]">
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DDD6EB] hover:bg-[#F5F3FA] text-sm font-medium text-[#1E1B2E] min-h-[42px] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Quizzes
              </button>

              <button
                type="button"
                onClick={() => startQuiz(activeQuiz)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium min-h-[42px] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Retake Quiz
              </button>
            </div>
          </div>
        </div>
      );
    }

    const answeredCount = Object.keys(selectedAnswers).length;
    const isCorrect = isChecked && selectedOption === question.correctIndex;

    return (
      <div className="space-y-6 max-w-3xl">
        <div className="bg-white border border-[#EAE6F3] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EAE6F3]">
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6D28D9] hover:text-[#5B21B6] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Quizzes
            </button>

            <span className="text-xs font-mono tabular-nums text-[#5B5470]">
              Question {currentIndex + 1} of {activeQuiz.questions.length} ·{' '}
              {answeredCount}/{activeQuiz.questions.length} answered
            </span>
          </div>

          <div>
            <p className="text-xs font-medium text-[#6D28D9] mb-1">
              {activeQuiz.title}
            </p>
            <h2 className="text-lg sm:text-xl font-semibold text-[#1E1B2E] leading-snug">
              {question.prompt}
            </h2>
          </div>

          {validationMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{validationMsg}</span>
            </div>
          )}

          <div
            role="radiogroup"
            aria-label={question.prompt}
            className="space-y-2.5"
          >
            {question.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isRightOption = idx === question.correctIndex;
              let cardStyle =
                'bg-white border-[#DDD6EB] hover:border-[#6D28D9]/50 text-[#1E1B2E]';
              if (isChecked) {
                if (isRightOption) {
                  cardStyle =
                    'bg-emerald-50 border-emerald-300 text-emerald-950';
                } else if (isSelected && !isRightOption) {
                  cardStyle = 'bg-rose-50 border-rose-300 text-rose-950';
                }
              } else if (isSelected) {
                cardStyle = 'bg-[#F4F0FD] border-[#6D28D9] text-[#1E1B2E]';
              }

              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isChecked}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-colors flex items-start gap-3 min-h-[48px] ${cardStyle}`}
                >
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs font-mono shrink-0 mt-0.5 ${
                      isSelected
                        ? 'border-[#6D28D9] bg-[#6D28D9] text-white'
                        : 'border-[#C7B8EA] text-[#5B5470]'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-relaxed">{option}</span>
                </button>
              );
            })}
          </div>

          {isChecked && (
            <div
              role="status"
              className={`p-4 rounded-xl border text-sm space-y-1 ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              <p className="font-semibold">
                {isCorrect ? 'Correct answer' : 'Review explanation'}
              </p>
              <p className="leading-relaxed">{question.explanation}</p>
            </div>
          )}

          <div className="pt-4 border-t border-[#EAE6F3] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => {
                setValidationMsg(null);
                setCurrentIndex((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DDD6EB] hover:bg-[#F5F3FA] disabled:opacity-40 disabled:pointer-events-none text-sm font-medium text-[#1E1B2E] min-h-[42px] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Previous
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isChecked && (
                <button
                  type="button"
                  onClick={handleCheckAnswer}
                  className="px-4 py-2.5 rounded-xl border border-[#6D28D9] text-[#6D28D9] hover:bg-[#F4F0FD] text-sm font-medium transition-colors min-h-[42px] whitespace-nowrap shrink-0"
                >
                  Check Answer
                </button>
              )}

              {currentIndex < activeQuiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setValidationMsg(null);
                    setCurrentIndex((i) =>
                      Math.min(activeQuiz.questions.length - 1, i + 1),
                    );
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium min-h-[42px] whitespace-nowrap shrink-0"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={savingScore}
                  onClick={handleFinishQuiz}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-medium min-h-[42px] whitespace-nowrap shrink-0"
                >
                  {savingScore && (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>{savingScore ? 'Scoring...' : 'Submit & Score Quiz'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#1E1B2E]">
              Quizzes & Checkpoints
            </h2>
            <p className="text-sm text-[#5B5470] mt-1">
              Test your ISL concepts with interactive multiple-choice quizzes, instant explanations, and automatic score tracking saved to Firestore.
            </p>
          </div>
          <span className="text-xs text-[#5B5470] whitespace-nowrap shrink-0">
            {QUIZZES.length} Interactive Quizzes
          </span>
        </div>

        <div
          role="group"
          aria-label="Filter quizzes by category"
          className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EAE6F3]"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                  active
                    ? 'bg-[#6D28D9] text-white'
                    : 'bg-[#F4F1FA] text-[#5B5470] hover:text-[#1E1B2E]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {quizzes.map((quiz) => {
          const latestScore = getLatestScore(quiz.id);
          const isCompleted = latestScore !== null;
          return (
            <article
              key={quiz.id}
              className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs font-medium text-[#6D28D9]">
                    {quiz.category} · {quiz.level}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                      isCompleted ? 'text-emerald-700' : 'text-[#5B5470]'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <CircleDashed className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {isCompleted ? 'Completed' : 'Not Started'}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-[#1E1B2E] mb-1.5">
                  {quiz.title}
                </h3>
                <p className="text-sm text-[#5B5470] leading-relaxed mb-4">
                  {quiz.description}
                </p>

                <div className="grid grid-cols-3 gap-3 py-3 border-t border-b border-[#EAE6F3] text-xs">
                  <div>
                    <p className="text-[#5B5470] mb-0.5 inline-flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Questions
                    </p>
                    <p className="text-sm font-semibold text-[#1E1B2E] font-mono tabular-nums">
                      {quiz.questions.length}
                    </p>
                  </div>

                  <div>
                    <p className="text-[#5B5470] mb-0.5 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      Duration
                    </p>
                    <p className="text-sm font-semibold text-[#1E1B2E] font-mono tabular-nums">
                      {quiz.timeLimit}
                    </p>
                  </div>

                  <div>
                    <p className="text-[#5B5470] mb-0.5 inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" aria-hidden="true" />
                      Latest Score
                    </p>
                    <p className="text-sm font-semibold text-[#1E1B2E] font-mono tabular-nums">
                      {latestScore !== null ? `${latestScore}%` : '—'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => startQuiz(quiz)}
                  className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  {isCompleted ? 'Retake Quiz' : 'Start Quiz'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
