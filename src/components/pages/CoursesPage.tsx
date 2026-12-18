import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Info,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { CourseCategory } from '../../types/isl';
import {
  COURSE_CATEGORIES,
  calculateCourseProgress,
} from '../../utils/curriculum';
import { LessonVideoCard } from '../courses/LessonVideoCard';

interface CoursesPageProps {
  initialCourseId?: string | null;
  initialLessonId?: string | null;
  onClearInitialSelection?: () => void;
}

export function CoursesPage({
  initialCourseId,
  initialLessonId,
  onClearInitialSelection,
}: CoursesPageProps) {
  const { profile, completedLessonIds, toggleEnrollment, toggleLessonComplete } =
    useAuth();
  const [activeCourseId, setActiveCourseId] = useState<string | null>(
    initialCourseId ?? null,
  );
  const [activeLessonId, setActiveLessonId] = useState<string | null>(
    initialLessonId ?? null,
  );
  const [updatingEnrollId, setUpdatingEnrollId] = useState<string | null>(null);
  const [updatingLessonId, setUpdatingLessonId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (initialCourseId) {
      setActiveCourseId(initialCourseId);
      const foundCourse = COURSE_CATEGORIES.find((c) => c.id === initialCourseId);
      if (foundCourse) {
        const targetLesson =
          foundCourse.lessons.find((l) => l.id === initialLessonId) ??
          foundCourse.lessons[0];
        setActiveLessonId(targetLesson?.id ?? null);
      }
      onClearInitialSelection?.();
    }
  }, [initialCourseId, initialLessonId, onClearInitialSelection]);

  const enrolledIds = profile?.enrolledCourseIds ?? ['greetings'];
  const activeCourse =
    COURSE_CATEGORIES.find((c) => c.id === activeCourseId) ?? null;

  const openCourse = (course: CourseCategory, lessonId?: string) => {
    setActionError(null);
    setActiveCourseId(course.id);
    const completedSet = new Set(completedLessonIds);
    const fallbackLesson =
      course.lessons.find((l) => !completedSet.has(l.id)) ?? course.lessons[0];
    setActiveLessonId(lessonId ?? fallbackLesson?.id ?? null);
  };

  const handleToggleEnroll = async (course: CourseCategory) => {
    setActionError(null);
    setUpdatingEnrollId(course.id);
    try {
      await toggleEnrollment(course.id, course.title);
    } catch {
      setActionError('Could not update your course enrollment. Please try again.');
    } finally {
      setUpdatingEnrollId(null);
    }
  };

  if (activeCourse) {
    const courseProgress = calculateCourseProgress(activeCourse, completedLessonIds);
    const currentIndex = Math.max(
      0,
      activeCourse.lessons.findIndex((l) => l.id === activeLessonId),
    );
    const currentLesson =
      activeCourse.lessons[currentIndex] ?? activeCourse.lessons[0];
    const isLessonComplete = completedLessonIds.includes(currentLesson.id);
    const prevLesson =
      currentIndex > 0 ? activeCourse.lessons[currentIndex - 1] : null;
    const nextLesson =
      currentIndex < activeCourse.lessons.length - 1
        ? activeCourse.lessons[currentIndex + 1]
        : null;
    const isEnrolled = enrolledIds.includes(activeCourse.id);

    const handleMarkLesson = async () => {
      setActionError(null);
      setUpdatingLessonId(currentLesson.id);
      try {
        await toggleLessonComplete({
          lessonId: currentLesson.id,
          lessonTitle: currentLesson.title,
          courseId: activeCourse.id,
          completed: !isLessonComplete,
        });
      } catch {
        setActionError('Could not save lesson progress to Firestore. Please retry.');
      } finally {
        setUpdatingLessonId(null);
      }
    };

    return (
      <div className="space-y-6">
        {/* Course Header & Back Navigation */}
        <div className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveCourseId(null);
                setActiveLessonId(null);
                setActionError(null);
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6D28D9] hover:text-[#5B21B6] whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to All Courses
            </button>

            <button
              type="button"
              disabled={updatingEnrollId === activeCourse.id}
              onClick={() => handleToggleEnroll(activeCourse)}
              className="px-3.5 py-2 rounded-xl border border-[#DDD6EB] hover:bg-[#F5F3FA] text-xs font-medium text-[#1E1B2E] whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {updatingEnrollId === activeCourse.id
                ? 'Saving...'
                : isEnrolled
                  ? 'Enrolled in My Classes'
                  : 'Add to My Classes'}
            </button>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#6D28D9] mb-1">
                {activeCourse.level} · {activeCourse.lessons.length} Lessons ·{' '}
                {activeCourse.estimatedHours}
              </p>
              <h2 className="text-2xl font-semibold text-[#1E1B2E]">
                {activeCourse.title}
              </h2>
              <p className="text-sm text-[#5B5470] mt-1 max-w-2xl">
                {activeCourse.description}
              </p>
            </div>

            <div className="w-full md:w-64 shrink-0">
              <div className="flex items-center justify-between text-xs text-[#5B5470] mb-1.5">
                <span className="tabular-nums">
                  {courseProgress.completedCount} of {courseProgress.totalCount}{' '}
                  lessons completed
                </span>
                <span className="font-mono tabular-nums font-medium text-[#1E1B2E]">
                  {courseProgress.percent}%
                </span>
              </div>
              <div
                className="w-full h-2 bg-[#F1ECF9] rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={courseProgress.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${activeCourse.title} completion progress`}
              >
                <div
                  className="h-full bg-[#6D28D9] rounded-full transition-all duration-300"
                  style={{ width: `${courseProgress.percent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm"
          >
            {actionError}
          </div>
        )}

        {/* Two-Column Lesson Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lesson Navigation List */}
          <aside className="lg:col-span-4 bg-white border border-[#EAE6F3] rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-[#1E1B2E] mb-3">
              Course Lessons
            </h3>
            <nav aria-label={`${activeCourse.title} lessons`} className="space-y-2">
              {activeCourse.lessons.map((lesson) => {
                const isSelected = lesson.id === currentLesson.id;
                const isDone = completedLessonIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    aria-current={isSelected ? 'step' : undefined}
                    onClick={() => setActiveLessonId(lesson.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                      isSelected
                        ? 'bg-[#F4F0FD] border-[#6D28D9]/40 text-[#1E1B2E]'
                        : 'bg-white border-[#EAE6F3] hover:bg-[#FAF9FC] text-[#1E1B2E]'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {isDone ? (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className={`w-4 h-4 ${
                            isSelected ? 'text-[#6D28D9]' : 'text-[#968EAE]'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-mono tabular-nums text-[#5B5470]">
                        Lesson {lesson.lessonNumber} · {lesson.duration}
                      </p>
                      <p className="text-sm font-medium text-[#1E1B2E] mt-0.5 leading-snug">
                        {lesson.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Active Lesson Reader */}
          <article className="lg:col-span-8 bg-white border border-[#EAE6F3] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EAE6F3]">
              <div>
                <p className="text-xs font-medium text-[#6D28D9] font-mono tabular-nums mb-1">
                  Lesson {currentLesson.lessonNumber} of {activeCourse.lessons.length}{' '}
                  · {currentLesson.duration}
                </p>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#1E1B2E]">
                  {currentLesson.title}
                </h3>
              </div>

              <button
                type="button"
                disabled={updatingLessonId === currentLesson.id}
                onClick={handleMarkLesson}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[42px] whitespace-nowrap shrink-0 ${
                  isLessonComplete
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white'
                }`}
              >
                {updatingLessonId === currentLesson.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {updatingLessonId === currentLesson.id
                    ? 'Saving...'
                    : isLessonComplete
                      ? 'Completed (Undo)'
                      : 'Mark as Complete'}
                </span>
              </button>
            </div>

            {/* Short Lesson Introduction */}
            {currentLesson.introduction && (
              <p className="text-sm sm:text-[15px] text-[#5B5470] leading-relaxed">
                {currentLesson.introduction}
              </p>
            )}

            {/* Learning Objectives */}
            <section aria-labelledby="lesson-objectives-heading">
              <h4
                id="lesson-objectives-heading"
                className="text-sm font-semibold text-[#1E1B2E] mb-2.5"
              >
                Learning Objectives
              </h4>
              <ul className="space-y-2 text-sm text-[#1E1B2E]/90">
                {currentLesson.objectives.map((objective) => (
                  <li key={objective} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#6D28D9] mt-2 shrink-0"
                    />
                    <span className="leading-relaxed">{objective}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Designated Official ISL Video Player */}
            <LessonVideoCard
              video={currentLesson.islrtcVideo}
              headingId="islrtc-video-heading"
            />

            {/* Supplementary Official Videos */}
            {currentLesson.supplementaryVideos &&
              currentLesson.supplementaryVideos.length > 0 && (
                <div className="space-y-4">
                  {currentLesson.supplementaryVideos.map((supVideo, idx) => (
                    <LessonVideoCard
                      key={`${currentLesson.id}-sup-${idx}`}
                      video={supVideo}
                      headingId={`islrtc-sup-video-${idx}`}
                    />
                  ))}
                </div>
              )}

            {/* Expert-Reviewed Material Notice for Supplementary-Only Lessons */}
            {currentLesson.expertMaterialNotice && (
              <div
                role="note"
                className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm flex items-start gap-2.5"
              >
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{currentLesson.expertMaterialNotice}</span>
              </div>
            )}

            {/* Beginner-Friendly Explanation */}
            <section aria-labelledby="lesson-explanation-heading" className="space-y-3">
              <h4
                id="lesson-explanation-heading"
                className="text-sm font-semibold text-[#1E1B2E]"
              >
                Beginner Explanation
              </h4>
              {currentLesson.explanation.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-[15px] text-[#1E1B2E]/90 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </section>

            {/* Additional Official Resources */}
            {currentLesson.additionalResources &&
              currentLesson.additionalResources.length > 0 && (
                <section
                  aria-labelledby="additional-resources-heading"
                  className="pt-4 border-t border-[#EAE6F3] space-y-3"
                >
                  <h4
                    id="additional-resources-heading"
                    className="text-sm font-semibold text-[#1E1B2E]"
                  >
                    Additional Resources
                  </h4>
                  <div className="space-y-2.5">
                    {currentLesson.additionalResources.map((res) => (
                      <div
                        key={res.title}
                        className="p-4 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-medium text-[#6D28D9]">
                            {res.source}
                          </p>
                          <p className="text-sm font-semibold text-[#1E1B2E] mt-0.5">
                            {res.title}
                          </p>
                          <p className="text-xs text-[#5B5470] mt-1 leading-relaxed">
                            {res.description}
                          </p>
                        </div>
                        {res.url && (
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDD6EB] bg-white hover:bg-[#F5F3FA] text-xs font-medium text-[#1E1B2E] whitespace-nowrap shrink-0 self-start sm:self-center"
                          >
                            <span>Open Resource</span>
                            <ExternalLink
                              className="w-3.5 h-3.5 text-[#6D28D9]"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

            {/* Guided Practice Focus */}
            <section className="pt-4 border-t border-[#EAE6F3]">
              <h4 className="text-sm font-semibold text-[#1E1B2E] mb-1">
                Guided Practice Focus
              </h4>
              <p className="text-sm text-[#5B5470] leading-relaxed">
                {currentLesson.practiceFocus}
              </p>
            </section>

            {/* Previous & Next Lesson Navigation */}
            <div className="pt-5 border-t border-[#EAE6F3] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={!prevLesson}
                onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DDD6EB] hover:bg-[#F5F3FA] disabled:opacity-40 disabled:pointer-events-none text-sm font-medium text-[#1E1B2E] min-h-[42px] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous Lesson</span>
              </button>

              <button
                type="button"
                disabled={!nextLesson}
                onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-40 disabled:pointer-events-none text-white text-sm font-medium min-h-[42px] whitespace-nowrap shrink-0"
              >
                <span>Next Lesson</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#1E1B2E]">
            ISL Course Catalogue
          </h2>
          <p className="text-sm text-[#5B5470] mt-1 max-w-2xl leading-relaxed">
            Explore four structured beginner courses with guided lessons, learning objectives, and official ISLRTC and NCERT video resources. Your lesson completion saves directly to Firestore.
          </p>
        </div>
        <span className="text-xs text-[#5B5470] whitespace-nowrap shrink-0">
          {COURSE_CATEGORIES.length} Courses · 12 Lessons
        </span>
      </div>

      {actionError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm"
        >
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {COURSE_CATEGORIES.map((course) => {
          const isEnrolled = enrolledIds.includes(course.id);
          const progress = calculateCourseProgress(course, completedLessonIds);

          return (
            <article
              key={course.id}
              className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs font-medium text-[#6D28D9]">
                    {course.level} · {course.lessons.length} Lessons ·{' '}
                    {course.estimatedHours}
                  </span>
                  {isEnrolled && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Enrolled
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-semibold text-[#1E1B2E] mb-2">
                  {course.title}
                </h3>
                <p className="text-sm text-[#5B5470] leading-relaxed mb-5">
                  {course.description}
                </p>

                <ul className="space-y-1.5 mb-6 text-xs text-[#5B5470]">
                  {course.lessons.map((lesson) => {
                    const done = completedLessonIds.includes(lesson.id);
                    return (
                      <li key={lesson.id} className="flex items-center gap-2">
                        {done ? (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-emerald-700 shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <BookOpen
                            className="w-3.5 h-3.5 text-[#7C7494] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className={done ? 'text-[#1E1B2E] font-medium' : ''}>
                          {lesson.lessonNumber}. {lesson.title}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#5B5470] mb-1.5">
                    <span className="tabular-nums">
                      {progress.completedCount} of {progress.totalCount} lessons
                      completed
                    </span>
                    <span className="font-mono tabular-nums font-medium text-[#1E1B2E]">
                      {progress.percent}%
                    </span>
                  </div>
                  <div
                    className="w-full h-2 bg-[#F1ECF9] rounded-full overflow-hidden"
                    role="progressbar"
                    aria-valuenow={progress.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${course.title} progress`}
                  >
                    <div
                      className="h-full bg-[#6D28D9] rounded-full transition-all duration-300"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EAE6F3]">
                  <button
                    type="button"
                    disabled={updatingEnrollId === course.id}
                    onClick={() => handleToggleEnroll(course)}
                    className="text-xs font-medium text-[#5B5470] hover:text-[#1E1B2E] disabled:opacity-60 py-2 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                  >
                    <Clock className="w-3.5 h-3.5 hidden" aria-hidden="true" />
                    {updatingEnrollId === course.id
                      ? 'Saving...'
                      : isEnrolled
                        ? 'Remove from My Classes'
                        : 'Add to My Classes'}
                  </button>

                  <button
                    type="button"
                    onClick={() => openCourse(course)}
                    className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    {progress.completedCount > 0 ? 'Continue Course' : 'View Course'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
