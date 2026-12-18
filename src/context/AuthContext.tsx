import {
  EmailAuthProvider,
  type User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { auth } from '../firebase';
import {
  createStudentProfile,
  getStudentProfile,
  listAssignmentProgress,
  listCompletedLessonIds,
  listQuizAttempts,
  listStudentActivities,
  recordStudentActivity,
  saveAssignmentProgress,
  saveQuizAttempt,
  setLessonCompletion,
  toggleCourseEnrollment,
  updateStudentProfileSettings,
} from '../services/studentService';
import type {
  AssignmentProgressRecord,
  AvatarColor,
  LearningTrack,
  QuizAttemptRecord,
  StudentActivity,
  StudentProfile,
} from '../types/isl';
import { mapFirebaseAuthError } from '../utils/authErrors';

interface AuthContextValue {
  user: User | null;
  profile: StudentProfile | null;
  activities: StudentActivity[];
  completedLessonIds: string[];
  quizAttempts: QuizAttemptRecord[];
  assignmentProgress: Record<string, AssignmentProgressRecord>;
  authReady: boolean;
  profileLoading: boolean;
  profileError: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateSettings: (updates: {
    fullName: string;
    bio: string;
    learningTrack: LearningTrack;
    dailyGoalMinutes: number;
    avatarColor: AvatarColor;
  }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  toggleEnrollment: (courseId: string, courseTitle: string) => Promise<void>;
  toggleLessonComplete: (params: {
    lessonId: string;
    lessonTitle: string;
    courseId: string;
    completed: boolean;
  }) => Promise<void>;
  submitQuizAttempt: (params: {
    quizId: string;
    quizTitle: string;
    correctCount: number;
    totalCount: number;
    scorePercent: number;
  }) => Promise<void>;
  saveAssignment: (params: {
    assignmentId: string;
    assignmentTitle: string;
    status: 'Pending' | 'Completed';
    reflectionNote: string;
  }) => Promise<void>;
  refreshStudentData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [activities, setActivities] = useState<StudentActivity[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptRecord[]>([]);
  const [assignmentProgress, setAssignmentProgress] = useState<
    Record<string, AssignmentProgressRecord>
  >({});
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const loadStudentData = useCallback(async (firebaseUser: User) => {
    setProfileLoading(true);
    setProfileError(null);
    try {
      let existingProfile = await getStudentProfile(firebaseUser.uid);
      if (!existingProfile) {
        existingProfile = await createStudentProfile({
          uid: firebaseUser.uid,
          fullName:
            firebaseUser.displayName ||
            firebaseUser.email?.split('@')[0] ||
            'ISL Student',
          email: firebaseUser.email || '',
        });
        await recordStudentActivity({
          uid: firebaseUser.uid,
          title: 'Joined ISL Pathway',
          category: 'profile',
          detail: 'Created your independent student profile and enrolled in ISL Greetings.',
        });
      }

      const [userActivities, lessonIds, attempts, assignmentsMap] = await Promise.all([
        listStudentActivities(firebaseUser.uid),
        listCompletedLessonIds(firebaseUser.uid),
        listQuizAttempts(firebaseUser.uid),
        listAssignmentProgress(firebaseUser.uid),
      ]);

      setProfile(existingProfile);
      setActivities(userActivities);
      setCompletedLessonIds(lessonIds);
      setQuizAttempts(attempts);
      setAssignmentProgress(assignmentsMap);
    } catch (err) {
      setProfileError(
        err instanceof Error
          ? 'We could not load your student learning data from Firestore.'
          : 'Unable to load student profile.',
      );
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadStudentData(firebaseUser);
      } else {
        setProfile(null);
        setActivities([]);
        setCompletedLessonIds([]);
        setQuizAttempts([]);
        setAssignmentProgress({});
        setProfileError(null);
        setProfileLoading(false);
      }
    });
    return unsubscribe;
  }, [loadStudentData]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }, []);

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      try {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        await updateProfile(credential.user, {
          displayName: fullName.trim(),
        });
        const created = await createStudentProfile({
          uid: credential.user.uid,
          fullName: fullName.trim(),
          email: email.trim(),
        });
        await recordStudentActivity({
          uid: credential.user.uid,
          title: 'Registered Student Account',
          category: 'profile',
          detail: 'Set up your personal ISL Pathway account and enrolled in ISL Greetings.',
        });
        setProfile(created);
        const latestActivities = await listStudentActivities(credential.user.uid);
        setActivities(latestActivities);
      } catch (error) {
        throw new Error(mapFirebaseAuthError(error));
      }
    },
    [],
  );

  const resetPassword = useCallback(async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }, []);

  const updateSettings = useCallback(
    async (updates: {
      fullName: string;
      bio: string;
      learningTrack: LearningTrack;
      dailyGoalMinutes: number;
      avatarColor: AvatarColor;
    }) => {
      if (!user) throw new Error('You must be signed in to update settings.');
      await updateStudentProfileSettings(user.uid, updates);
      if (updates.fullName.trim() !== user.displayName) {
        await updateProfile(user, { displayName: updates.fullName.trim() });
      }
      await recordStudentActivity({
        uid: user.uid,
        title: 'Updated Student Profile',
        category: 'profile',
        detail: `Track set to ${updates.learningTrack} (${updates.dailyGoalMinutes} min/day).`,
      });
      await loadStudentData(user);
    },
    [user, loadStudentData],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!user || !user.email) {
        throw new Error('You must be signed in to change your password.');
      }
      try {
        const credential = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);
        await recordStudentActivity({
          uid: user.uid,
          title: 'Updated Account Password',
          category: 'profile',
          detail: 'Changed your student account password securely.',
        });
        await loadStudentData(user);
      } catch (error) {
        throw new Error(mapFirebaseAuthError(error));
      }
    },
    [user, loadStudentData],
  );

  const toggleEnrollment = useCallback(
    async (courseId: string, courseTitle: string) => {
      if (!user || !profile) return;
      const wasEnrolled = profile.enrolledCourseIds.includes(courseId);
      const nextIds = await toggleCourseEnrollment(
        user.uid,
        profile.enrolledCourseIds,
        courseId,
      );
      setProfile((prev) => (prev ? { ...prev, enrolledCourseIds: nextIds } : prev));
      await recordStudentActivity({
        uid: user.uid,
        title: wasEnrolled ? `Removed ${courseTitle}` : `Added ${courseTitle} to Pathway`,
        category: 'course',
        detail: wasEnrolled
          ? 'Updated your enrolled courses in My Classes.'
          : 'Enrolled in course category for structured ISL study.',
      });
      const updatedActivities = await listStudentActivities(user.uid);
      setActivities(updatedActivities);
    },
    [user, profile],
  );

  const toggleLessonComplete = useCallback(
    async (params: {
      lessonId: string;
      lessonTitle: string;
      courseId: string;
      completed: boolean;
    }) => {
      if (!user) return;
      const result = await setLessonCompletion({
        uid: user.uid,
        lessonId: params.lessonId,
        courseId: params.courseId,
        completed: params.completed,
        currentCompletedIds: completedLessonIds,
      });

      setCompletedLessonIds(result.completedLessonIds);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              lessonsCompleted: result.lessonsCompleted,
              overallProgress: result.overallProgress,
            }
          : prev,
      );

      await recordStudentActivity({
        uid: user.uid,
        title: params.completed
          ? `Completed Lesson: ${params.lessonTitle}`
          : `Reopened Lesson: ${params.lessonTitle}`,
        category: 'course',
        detail: params.completed
          ? `Overall course progress updated to ${result.overallProgress}%.`
          : `Overall course progress updated to ${result.overallProgress}%.`,
      });
      const updatedActivities = await listStudentActivities(user.uid);
      setActivities(updatedActivities);
    },
    [user, completedLessonIds],
  );

  const submitQuizAttempt = useCallback(
    async (params: {
      quizId: string;
      quizTitle: string;
      correctCount: number;
      totalCount: number;
      scorePercent: number;
    }) => {
      if (!user) return;
      await saveQuizAttempt({
        uid: user.uid,
        ...params,
      });
      await recordStudentActivity({
        uid: user.uid,
        title: `Completed Quiz: ${params.quizTitle}`,
        category: 'quiz',
        detail: `Scored ${params.correctCount}/${params.totalCount} (${params.scorePercent}%).`,
      });
      const [latestAttempts, latestActivities] = await Promise.all([
        listQuizAttempts(user.uid),
        listStudentActivities(user.uid),
      ]);
      setQuizAttempts(latestAttempts);
      setActivities(latestActivities);
    },
    [user],
  );

  const saveAssignment = useCallback(
    async (params: {
      assignmentId: string;
      assignmentTitle: string;
      status: 'Pending' | 'Completed';
      reflectionNote: string;
    }) => {
      if (!user) return;
      await saveAssignmentProgress({
        uid: user.uid,
        assignmentId: params.assignmentId,
        status: params.status,
        reflectionNote: params.reflectionNote,
      });
      await recordStudentActivity({
        uid: user.uid,
        title:
          params.status === 'Completed'
            ? `Completed Assignment: ${params.assignmentTitle}`
            : `Saved Draft: ${params.assignmentTitle}`,
        category: 'assignment',
        detail:
          params.status === 'Completed'
            ? 'Saved reflection notes and marked assignment complete.'
            : 'Saved progress note in Firestore.',
      });
      const [latestMap, latestActivities] = await Promise.all([
        listAssignmentProgress(user.uid),
        listStudentActivities(user.uid),
      ]);
      setAssignmentProgress(latestMap);
      setActivities(latestActivities);
    },
    [user],
  );

  const refreshStudentData = useCallback(async () => {
    if (user) {
      await loadStudentData(user);
    }
  }, [user, loadStudentData]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      activities,
      completedLessonIds,
      quizAttempts,
      assignmentProgress,
      authReady,
      profileLoading,
      profileError,
      login,
      register,
      resetPassword,
      logout,
      updateSettings,
      changePassword,
      toggleEnrollment,
      toggleLessonComplete,
      submitQuizAttempt,
      saveAssignment,
      refreshStudentData,
    }),
    [
      user,
      profile,
      activities,
      completedLessonIds,
      quizAttempts,
      assignmentProgress,
      authReady,
      profileLoading,
      profileError,
      login,
      register,
      resetPassword,
      logout,
      updateSettings,
      changePassword,
      toggleEnrollment,
      toggleLessonComplete,
      submitQuizAttempt,
      saveAssignment,
      refreshStudentData,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
