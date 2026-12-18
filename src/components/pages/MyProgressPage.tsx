import { Award, BookOpen, Calendar, CheckSquare, ClipboardCheck, Flame } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  COURSE_CATEGORIES,
  QUIZZES,
  SAMPLE_ASSIGNMENTS,
  calculateCourseProgress,
  calculateOverallProgress,
  computeQuizAverage,
} from '../../utils/curriculum';

export function MyProgressPage() {
  const {
    profile,
    activities,
    completedLessonIds,
    quizAttempts,
    assignmentProgress,
  } = useAuth();

  const streakDays = profile?.streakDays ?? 1;
  const enrolledIds = profile?.enrolledCourseIds ?? ['greetings'];
  const overallSummary = calculateOverallProgress(completedLessonIds);

  const completedAssignments = SAMPLE_ASSIGNMENTS.filter(
    (a) => assignmentProgress[a.id]?.status === 'Completed',
  ).length;
  const uniqueQuizzesCompleted = new Set(quizAttempts.map((a) => a.quizId)).size;
  const quizAverage = computeQuizAverage(quizAttempts);

  return (
    <div className="space-y-8">
      {/* Summary KPI Row */}
      <section
        aria-labelledby="progress-summary-heading"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        <h2 id="progress-summary-heading" className="sr-only">
          Student learning progress summary
        </h2>

        <div className="bg-white border border-[#EAE6F3] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#5B5470]">Lessons Completed</span>
            <BookOpen className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-semibold text-[#1E1B2E] tabular-nums">
            {overallSummary.completedCount} / {overallSummary.totalCount}
          </p>
          <p className="text-xs text-[#5B5470] mt-1">
            Firestore synced · {streakDays}-day streak
          </p>
        </div>

        <div className="bg-white border border-[#EAE6F3] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#5B5470]">Courses in Plan</span>
            <Flame className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-semibold text-[#1E1B2E] tabular-nums">
            {enrolledIds.length} / {COURSE_CATEGORIES.length}
          </p>
          <p className="text-xs text-[#5B5470] mt-1">
            Overall progress: {overallSummary.percent}%
          </p>
        </div>

        <div className="bg-white border border-[#EAE6F3] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#5B5470]">Quiz Performance</span>
            <Award className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-semibold text-[#1E1B2E] tabular-nums">
            {quizAverage !== null ? `${quizAverage}%` : '—'}
          </p>
          <p className="text-xs text-[#5B5470] mt-1 tabular-nums">
            Firestore synced · {uniqueQuizzesCompleted}/{QUIZZES.length} quizzes taken
          </p>
        </div>

        <div className="bg-white border border-[#EAE6F3] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#5B5470]">Assignment Completion</span>
            <ClipboardCheck className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-semibold text-[#1E1B2E] tabular-nums">
            {completedAssignments} / {SAMPLE_ASSIGNMENTS.length}
          </p>
          <p className="text-xs text-[#5B5470] mt-1 tabular-nums">
            Firestore synced ·{' '}
            {Math.round((completedAssignments / SAMPLE_ASSIGNMENTS.length) * 100)}% done
          </p>
        </div>
      </section>

      {/* Course Progress Breakdown + Quiz Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#1E1B2E]">
              Course Progress Breakdown
            </h3>
            <span className="text-xs text-[#5B5470]">
              Based on completed lessons
            </span>
          </div>

          <div className="divide-y divide-[#EAE6F3] border-t border-[#EAE6F3]">
            {COURSE_CATEGORIES.map((course) => {
              const progress = calculateCourseProgress(course, completedLessonIds);
              return (
                <div key={course.id} className="py-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#1E1B2E]">
                      {course.title}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#5B5470]">
                      {progress.completedCount}/{progress.totalCount} lessons ·{' '}
                      {progress.percent}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#F1ECF9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#6D28D9] rounded-full transition-all duration-300"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#1E1B2E]">
              Quiz Results
            </h3>
            <span className="text-xs text-[#5B5470]">
              {quizAttempts.length} {quizAttempts.length === 1 ? 'attempt' : 'attempts'}
            </span>
          </div>

          <div className="divide-y divide-[#EAE6F3] border-t border-[#EAE6F3]">
            {QUIZZES.map((quiz) => {
              const latest = quizAttempts.find((a) => a.quizId === quiz.id);
              return (
                <div
                  key={quiz.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1E1B2E] truncate">
                      {quiz.title}
                    </p>
                    <p className="text-xs text-[#5B5470] mt-0.5 tabular-nums">
                      {quiz.category} · {quiz.questions.length} questions
                      {latest ? ` · ${latest.completedAtText}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <CheckSquare
                      className={`w-4 h-4 ${
                        latest ? 'text-emerald-700' : 'text-[#968EAE]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-mono tabular-nums font-medium text-[#1E1B2E]">
                      {latest ? `${latest.scorePercent}%` : 'Not taken'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Live Firestore Learning Activity History */}
      <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-[#1E1B2E]">
              Learning Activity History
            </h3>
            <p className="text-xs text-[#5B5470] mt-0.5">
              Private log stored in Cloud Firestore for your student account
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#5B5470]">
            {activities.length} {activities.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {activities.length === 0 ? (
          <p className="text-sm text-[#5B5470] py-8 text-center border-t border-[#EAE6F3]">
            Your Firestore activity timeline will populate as you complete lessons, quizzes, and assignments.
          </p>
        ) : (
          <div className="divide-y divide-[#EAE6F3] border-t border-[#EAE6F3]">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-medium text-[#1E1B2E]">
                    {activity.title}
                  </p>
                  <p className="text-xs text-[#5B5470] mt-0.5">{activity.detail}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#5B5470] shrink-0">
                  <Calendar className="w-3.5 h-3.5 text-[#7C7494]" aria-hidden="true" />
                  {activity.createdAtText}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
