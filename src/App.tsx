import { useCallback, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthScreen } from './components/auth/AuthScreen';
import { AppShell } from './components/layout/AppShell';
import { AiTutorPage } from './components/pages/AiTutorPage';
import { AssignmentsPage } from './components/pages/AssignmentsPage';
import { CoursesPage } from './components/pages/CoursesPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { MyClassesPage } from './components/pages/MyClassesPage';
import { MyProgressPage } from './components/pages/MyProgressPage';
import { QuizzesPage } from './components/pages/QuizzesPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import type { NavPage } from './types/isl';

function AuthenticatedWorkspace() {
  const { user, authReady, profileLoading, profileError, refreshStudentData } =
    useAuth();
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [targetCourseId, setTargetCourseId] = useState<string | null>(null);
  const [targetLessonId, setTargetLessonId] = useState<string | null>(null);

  const handleOpenCourse = useCallback((courseId: string, lessonId?: string) => {
    setTargetCourseId(courseId);
    setTargetLessonId(lessonId ?? null);
    setActivePage('courses');
  }, []);

  const handleClearSelection = useCallback(() => {
    setTargetCourseId(null);
    setTargetLessonId(null);
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF9FC] flex flex-col items-center justify-center p-6">
        <Loader2
          className="w-8 h-8 text-[#6D28D9] animate-spin mb-3"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-[#5B5470]">
          Restoring your ISL Pathway session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <AppShell activePage={activePage} onNavigate={setActivePage}>
      {profileError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{profileError}</span>
          </div>
          <button
            type="button"
            onClick={() => void refreshStudentData()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-medium text-rose-900 hover:bg-rose-100 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {profileLoading && activePage === 'dashboard' ? (
        <div className="bg-white border border-[#EAE6F3] rounded-2xl p-10 text-center shadow-sm">
          <Loader2
            className="w-6 h-6 text-[#6D28D9] animate-spin mx-auto mb-3"
            aria-hidden="true"
          />
          <p className="text-sm text-[#5B5470]">Loading your student dashboard...</p>
        </div>
      ) : (
        <>
          {activePage === 'dashboard' && (
            <DashboardPage
              onNavigate={setActivePage}
              onOpenCourse={handleOpenCourse}
            />
          )}
          {activePage === 'my-classes' && (
            <MyClassesPage
              onNavigate={setActivePage}
              onOpenCourse={handleOpenCourse}
            />
          )}
          {activePage === 'courses' && (
            <CoursesPage
              initialCourseId={targetCourseId}
              initialLessonId={targetLessonId}
              onClearInitialSelection={handleClearSelection}
            />
          )}
          {activePage === 'assignments' && <AssignmentsPage />}
          {activePage === 'quizzes' && <QuizzesPage />}
          {activePage === 'ai-tutor' && (
            <AiTutorPage onOpenCourse={handleOpenCourse} />
          )}
          {activePage === 'my-progress' && <MyProgressPage />}
          {activePage === 'settings' && <SettingsPage />}
        </>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AuthenticatedWorkspace />
      </AuthProvider>
    </ErrorBoundary>
  );
}
