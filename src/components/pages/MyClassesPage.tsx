import { BookOpen, CalendarDays, Clock, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { NavPage } from '../../types/isl';
import {
  COURSE_CATEGORIES,
  SAMPLE_CLASSES,
  calculateCourseProgress,
} from '../../utils/curriculum';

interface MyClassesPageProps {
  onNavigate: (page: NavPage) => void;
  onOpenCourse: (courseId: string) => void;
}

export function MyClassesPage({ onNavigate, onOpenCourse }: MyClassesPageProps) {
  const { profile, completedLessonIds } = useAuth();
  const enrolledIds = profile?.enrolledCourseIds ?? ['greetings'];
  const enrolledCourses = COURSE_CATEGORIES.filter((course) =>
    enrolledIds.includes(course.id),
  );

  return (
    <div className="space-y-8">
      {/* Enrolled Courses Summary (Live Firestore Data) */}
      <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-[#1E1B2E]">
              Your Enrolled Courses
            </h2>
            <p className="text-sm text-[#5B5470] mt-0.5">
              Synced from your personal student profile ({enrolledCourses.length} selected)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Browse All Courses
          </button>
        </div>

        {enrolledCourses.length === 0 ? (
          <div className="py-10 text-center border-t border-[#EAE6F3]">
            <BookOpen className="w-7 h-7 text-[#7C7494] mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-medium text-[#1E1B2E]">
              You have not added any courses to your active class plan yet
            </p>
            <p className="text-xs text-[#5B5470] mt-1 mb-4">
              Visit Courses to add ISL Greetings, ISL Alphabets, ISL Numbers, or Everyday ISL Communication.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="px-4 py-2 rounded-xl border border-[#DDD6EB] hover:bg-[#F5F3FA] text-sm font-medium text-[#1E1B2E] whitespace-nowrap shrink-0"
            >
              Explore Course Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[#EAE6F3]">
            {enrolledCourses.map((course) => {
              const progress = calculateCourseProgress(course, completedLessonIds);
              return (
                <div
                  key={course.id}
                  className="p-4 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-[#6D28D9] mb-1">
                      {course.level} · {course.lessons.length} Lessons ·{' '}
                      {course.estimatedHours}
                    </p>
                    <h3 className="text-base font-semibold text-[#1E1B2E]">
                      {course.title}
                    </h3>
                    <p className="text-sm text-[#5B5470] mt-1 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#5B5470] mb-1">
                        <span className="tabular-nums">
                          {progress.completedCount} of {progress.totalCount}{' '}
                          lessons completed
                        </span>
                        <span className="font-mono tabular-nums font-medium text-[#1E1B2E]">
                          {progress.percent}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#E9E2F8] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#6D28D9] rounded-full"
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        Enrolled
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course.id)}
                        className="text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6] whitespace-nowrap shrink-0"
                      >
                        Open Lessons
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Guided Cohort Class Schedule (Sample Data Clearly Labeled) */}
      <section className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-[#1E1B2E]">
              Weekly Learning Sessions
            </h2>
            <p className="text-sm text-[#5B5470] mt-0.5">
              Sample class timetable showing how guided cohorts and live mentor clinics will appear
            </p>
          </div>
          <span className="text-xs text-[#5B5470]">Sample schedule</span>
        </div>

        <div className="divide-y divide-[#EAE6F3] border-t border-[#EAE6F3]">
          {SAMPLE_CLASSES.map((session) => (
            <div
              key={session.id}
              className="py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5B5470]">
                  <span
                    className={`font-medium ${
                      session.status === 'Active'
                        ? 'text-emerald-700'
                        : 'text-[#6D28D9]'
                    }`}
                  >
                    {session.status}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{session.format}</span>
                  <span aria-hidden="true">·</span>
                  <span>Mentor: {session.instructor}</span>
                </div>
                <h3 className="text-base font-semibold text-[#1E1B2E]">
                  {session.courseTitle}
                </h3>
                <p className="text-sm text-[#5B5470]">
                  Next focus: {session.nextTopic}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#1E1B2E]">
                  <CalendarDays className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                  <span>{session.schedule}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-[#5B5470]">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  45 min
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
