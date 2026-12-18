import {
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  CheckSquare,
  Clock,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { NavPage } from '../../types/isl';
import {
  SAMPLE_ASSIGNMENTS,
  calculateCourseProgress,
  calculateOverallProgress,
  filterAssignments,
  getNextRecommendedLesson,
} from '../../utils/curriculum';
import { Avatar } from '../Avatar';

interface DashboardPageProps {
  onNavigate: (page: NavPage) => void;
  onOpenCourse: (courseId: string, lessonId?: string) => void;
}

export function DashboardPage({ onNavigate, onOpenCourse }: DashboardPageProps) {
  const {
    profile,
    user,
    activities,
    completedLessonIds,
    assignmentProgress,
    profileLoading,
  } = useAuth();

  const displayName =
    profile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Student';
  const firstName = displayName.split(' ')[0];
  const streakDays = profile?.streakDays ?? 1;
  const enrolledIds = profile?.enrolledCourseIds ?? ['greetings'];
  const dailyGoal = profile?.dailyGoalMinutes ?? 20;

  const overallSummary = calculateOverallProgress(completedLessonIds);
  const recommended = getNextRecommendedLesson(enrolledIds, completedLessonIds);
  const continueProgress = calculateCourseProgress(
    recommended.course,
    completedLessonIds,
  );
  const upcomingAssignments = filterAssignments(
    SAMPLE_ASSIGNMENTS,
    assignmentProgress,
    'Pending',
  ).slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Personalized Welcome & Student Snapshot */}
      <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <Avatar
              name={displayName}
              color={profile?.avatarColor ?? 'violet'}
              size="lg"
            />
            <div>
              <p className="text-xs font-medium text-[#6D28D9] mb-1">
                Student Profile · {profile?.learningTrack ?? 'Beginner Foundations'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#1E1B2E] tracking-tight [text-wrap:balance]">
                Welcome back, {firstName}
              </h2>
              <p className="text-sm text-[#5B5470] mt-1 max-w-xl leading-relaxed">
                {profile?.bio
                  ? profile.bio
                  : `Your daily study target is ${dailyGoal} minutes. Pick up your Indian Sign Language pathway below.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-[#EAE6F3]">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#5B5470] mb-1">
                <Flame className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                <span>Daily Streak</span>
              </div>
              <p className="text-2xl font-semibold text-[#1E1B2E] tabular-nums">
                {profileLoading ? '—' : `${streakDays} ${streakDays === 1 ? 'day' : 'days'}`}
              </p>
            </div>

            <div className="h-10 w-px bg-[#EAE6F3] hidden sm:block" aria-hidden="true" />

            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#5B5470] mb-1">
                <TrendingUp className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                <span>Overall Progress</span>
              </div>
              <p className="text-2xl font-semibold text-[#1E1B2E] tabular-nums">
                {profileLoading ? '—' : `${overallSummary.percent}%`}
              </p>
            </div>

            <div className="h-10 w-px bg-[#EAE6F3] hidden sm:block" aria-hidden="true" />

            <div>
              <p className="text-xs font-medium text-[#5B5470] mb-1">Lessons Done</p>
              <p className="text-2xl font-semibold text-[#1E1B2E] tabular-nums">
                {profileLoading
                  ? '—'
                  : `${overallSummary.completedCount}/${overallSummary.totalCount}`}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#EAE6F3]">
          <div className="flex items-center justify-between text-xs text-[#5B5470] mb-2">
            <span>
              Curriculum completion ({overallSummary.completedCount} of{' '}
              {overallSummary.totalCount} lessons stored in Firestore)
            </span>
            <span className="font-mono tabular-nums font-medium text-[#1E1B2E]">
              {overallSummary.percent}%
            </span>
          </div>
          <div
            className="w-full h-2.5 bg-[#F1ECF9] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={overallSummary.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall ISL learning progress"
          >
            <div
              className="h-full bg-[#6D28D9] rounded-full transition-all duration-300"
              style={{ width: `${overallSummary.percent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Quick-Access Cards */}
      <section aria-labelledby="quick-access-heading">
        <div className="flex items-center justify-between mb-4">
          <h3 id="quick-access-heading" className="text-lg font-semibold text-[#1E1B2E]">
            Quick Access
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="group bg-white border border-[#EAE6F3] hover:border-[#6D28D9]/50 rounded-2xl p-6 text-left shadow-sm transition-colors flex flex-col justify-between min-h-[148px]"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#F4F0FD] text-[#6D28D9] flex items-center justify-center mb-4">
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <h4 className="text-base font-semibold text-[#1E1B2E] mb-1">
                Browse Courses
              </h4>
              <p className="text-sm text-[#5B5470] leading-relaxed">
                Study structured lessons across ISL Greetings, Alphabets, Numbers, and Everyday Communication.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#6D28D9] group-hover:gap-2 transition-all whitespace-nowrap">
              Open Courses
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('quizzes')}
            className="group bg-white border border-[#EAE6F3] hover:border-[#6D28D9]/50 rounded-2xl p-6 text-left shadow-sm transition-colors flex flex-col justify-between min-h-[148px]"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#F4F0FD] text-[#6D28D9] flex items-center justify-center mb-4">
                <CheckSquare className="w-5 h-5" aria-hidden="true" />
              </div>
              <h4 className="text-base font-semibold text-[#1E1B2E] mb-1">
                Beginner ISL Quizzes
              </h4>
              <p className="text-sm text-[#5B5470] leading-relaxed">
                Take multiple-choice quizzes with instant feedback, explanations, and saved scores.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#6D28D9] group-hover:gap-2 transition-all whitespace-nowrap">
              Start a Quiz
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ai-tutor')}
            className="group bg-white border border-[#EAE6F3] hover:border-[#6D28D9]/50 rounded-2xl p-6 text-left shadow-sm transition-colors flex flex-col justify-between min-h-[148px]"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#F4F0FD] text-[#6D28D9] flex items-center justify-center mb-4">
                <Bot className="w-5 h-5" aria-hidden="true" />
              </div>
              <h4 className="text-base font-semibold text-[#1E1B2E] mb-1">
                AI Tutor Workspace
              </h4>
              <p className="text-sm text-[#5B5470] leading-relaxed">
                Ask the Gemini-powered text tutor about ISL grammar, sign explanations, Deaf culture, and practice exercises.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#6D28D9] group-hover:gap-2 transition-all whitespace-nowrap">
              Open AI Tutor
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Continue Learning + Upcoming Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Continue Learning */}
        <section
          aria-labelledby="continue-learning-heading"
          className="lg:col-span-7 bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3
                id="continue-learning-heading"
                className="text-lg font-semibold text-[#1E1B2E]"
              >
                Continue Learning
              </h3>
              <span className="text-xs text-[#5B5470]">
                Recommended next lesson
              </span>
            </div>

            <div className="py-4 border-t border-b border-[#EAE6F3]">
              <p className="text-xs font-medium text-[#6D28D9] mb-1">
                {recommended.course.title} · Lesson {recommended.lesson.lessonNumber} ·{' '}
                {recommended.lesson.duration}
              </p>
              <h4 className="text-xl font-semibold text-[#1E1B2E] mb-2">
                {recommended.lesson.title}
              </h4>
              <p className="text-sm text-[#5B5470] leading-relaxed mb-5">
                {recommended.lesson.explanation[0]}
              </p>

              <div className="flex items-center justify-between text-xs text-[#5B5470] mb-1.5">
                <span className="tabular-nums">
                  {recommended.course.title}: {continueProgress.completedCount} of{' '}
                  {continueProgress.totalCount} lessons
                </span>
                <span className="font-mono tabular-nums font-medium text-[#1E1B2E]">
                  {continueProgress.percent}%
                </span>
              </div>
              <div className="w-full h-2 bg-[#F1ECF9] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#6D28D9] rounded-full transition-all duration-300"
                  style={{ width: `${continueProgress.percent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#5B5470] tabular-nums">
              {enrolledIds.length} {enrolledIds.length === 1 ? 'course' : 'courses'} in your study plan
            </span>
            <button
              type="button"
              onClick={() =>
                onOpenCourse(recommended.course.id, recommended.lesson.id)
              }
              className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              Continue Lesson
            </button>
          </div>
        </section>

        {/* Upcoming Assignments */}
        <section
          aria-labelledby="upcoming-assignments-heading"
          className="lg:col-span-5 bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3
                id="upcoming-assignments-heading"
                className="text-lg font-semibold text-[#1E1B2E]"
              >
                Upcoming Assignments
              </h3>
              <span className="text-xs text-[#5B5470]">Pending tasks</span>
            </div>

            {upcomingAssignments.length === 0 ? (
              <div className="py-8 text-center border-t border-[#EAE6F3]">
                <p className="text-sm font-medium text-emerald-700">
                  All beginner assignments completed
                </p>
                <p className="text-xs text-[#5B5470] mt-1">
                  Review your reflection notes anytime in Assignments.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#EAE6F3]">
                {upcomingAssignments.map((assignment) => (
                  <div key={assignment.id} className="py-3.5 first:pt-1 last:pb-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1E1B2E] truncate">
                          {assignment.title}
                        </p>
                        <p className="text-xs text-[#5B5470] mt-0.5">
                          {assignment.courseCategory} · {assignment.estimatedTime}
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#B45309] shrink-0">
                        Due {assignment.dueDate}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('assignments')}
            className="mt-5 w-full py-2.5 px-4 rounded-xl border border-[#DDD6EB] hover:bg-[#F5F3FA] text-sm font-medium text-[#1E1B2E] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Open Assignments
          </button>
        </section>
      </div>

      {/* Recent Activities (Live Firestore Student Log) */}
      <section
        aria-labelledby="recent-activities-heading"
        className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3
              id="recent-activities-heading"
              className="text-lg font-semibold text-[#1E1B2E]"
            >
              Recent Activities
            </h3>
            <p className="text-xs text-[#5B5470] mt-0.5">
              Recorded from your live student account in Firestore
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('my-progress')}
            className="text-sm font-medium text-[#6D28D9] hover:text-[#5B21B6] whitespace-nowrap shrink-0"
          >
            Full History
          </button>
        </div>

        {activities.length === 0 ? (
          <div className="py-8 text-center border-t border-[#EAE6F3]">
            <Clock className="w-6 h-6 text-[#7C7494] mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-medium text-[#1E1B2E]">
              No account activities recorded yet
            </p>
            <p className="text-xs text-[#5B5470] mt-1">
              Complete a lesson, finish a quiz, or submit an assignment to see live activity logs here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EAE6F3] border-t border-[#EAE6F3]">
            {activities.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5"
              >
                <div>
                  <p className="text-sm font-medium text-[#1E1B2E]">{item.title}</p>
                  <p className="text-xs text-[#5B5470] mt-0.5">{item.detail}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#5B5470] shrink-0">
                  <Calendar className="w-3.5 h-3.5 text-[#7C7494]" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{item.createdAtText}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
