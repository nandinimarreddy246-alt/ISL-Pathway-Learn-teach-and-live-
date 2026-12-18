import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import type {
  ActivityCategory,
  AssignmentProgressRecord,
  AvatarColor,
  LearningTrack,
  QuizAttemptRecord,
  StudentActivity,
  StudentProfile,
} from '../types/isl';
import { PROFILE_CONSTRAINTS, sanitizeProfileInput } from '../utils/authErrors';
import { calculateOverallProgress } from '../utils/curriculum';

function parseProfileSnapshot(
  uid: string,
  data: Record<string, unknown>,
): StudentProfile {
  return {
    uid: typeof data.uid === 'string' ? data.uid : uid,
    fullName: typeof data.fullName === 'string' ? data.fullName : 'Student',
    email: typeof data.email === 'string' ? data.email : '',
    bio: typeof data.bio === 'string' ? data.bio : '',
    learningTrack:
      data.learningTrack === 'Beginner Foundations' ||
      data.learningTrack === 'Conversational ISL' ||
      data.learningTrack === 'Academic & Workplace'
        ? data.learningTrack
        : 'Beginner Foundations',
    dailyGoalMinutes:
      typeof data.dailyGoalMinutes === 'number' ? data.dailyGoalMinutes : 20,
    avatarColor:
      data.avatarColor === 'violet' ||
      data.avatarColor === 'indigo' ||
      data.avatarColor === 'plum' ||
      data.avatarColor === 'amethyst'
        ? data.avatarColor
        : 'violet',
    streakDays: typeof data.streakDays === 'number' ? data.streakDays : 1,
    lessonsCompleted:
      typeof data.lessonsCompleted === 'number' ? data.lessonsCompleted : 0,
    overallProgress:
      typeof data.overallProgress === 'number' ? data.overallProgress : 0,
    enrolledCourseIds: Array.isArray(data.enrolledCourseIds)
      ? data.enrolledCourseIds.filter((item): item is string => typeof item === 'string')
      : [],
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function formatTimestamp(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return 'Just now';
}

export async function getStudentProfile(uid: string): Promise<StudentProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return null;
    }
    return parseProfileSnapshot(uid, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createStudentProfile(params: {
  uid: string;
  fullName: string;
  email: string;
}): Promise<StudentProfile> {
  const path = `users/${params.uid}`;
  const cleanName = params.fullName.trim().slice(0, PROFILE_CONSTRAINTS.fullNameMax);
  const safeName = cleanName.length >= 2 ? cleanName : 'ISL Student';
  const cleanEmail = params.email.trim().slice(0, PROFILE_CONSTRAINTS.emailMax);

  const payload = {
    uid: params.uid,
    fullName: safeName,
    email: cleanEmail,
    bio: '',
    learningTrack: 'Beginner Foundations' as LearningTrack,
    dailyGoalMinutes: 20,
    avatarColor: 'violet' as AvatarColor,
    streakDays: 1,
    lessonsCompleted: 0,
    overallProgress: 0,
    enrolledCourseIds: ['greetings'],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', params.uid), payload);
    return {
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStudentProfileSettings(
  uid: string,
  updates: {
    fullName: string;
    bio: string;
    learningTrack: LearningTrack;
    dailyGoalMinutes: number;
    avatarColor: AvatarColor;
  },
): Promise<void> {
  const path = `users/${uid}`;
  const sanitized = sanitizeProfileInput(updates);

  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: sanitized.fullName,
      bio: sanitized.bio,
      learningTrack: sanitized.learningTrack,
      dailyGoalMinutes: sanitized.dailyGoalMinutes,
      avatarColor: sanitized.avatarColor,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleCourseEnrollment(
  uid: string,
  currentEnrolledIds: string[],
  courseId: string,
): Promise<string[]> {
  const path = `users/${uid}`;
  const exists = currentEnrolledIds.includes(courseId);
  const nextIds = exists
    ? currentEnrolledIds.filter((id) => id !== courseId)
    : [...currentEnrolledIds, courseId].slice(0, PROFILE_CONSTRAINTS.enrolledCoursesMax);

  try {
    await updateDoc(doc(db, 'users', uid), {
      enrolledCourseIds: nextIds,
      updatedAt: serverTimestamp(),
    });
    return nextIds;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listCompletedLessonIds(uid: string): Promise<string[]> {
  const path = `users/${uid}/lessonProgress`;
  try {
    const q = query(
      collection(db, 'users', uid, 'lessonProgress'),
      where('userId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return typeof data.lessonId === 'string' ? data.lessonId : d.id;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setLessonCompletion(params: {
  uid: string;
  lessonId: string;
  courseId: string;
  completed: boolean;
  currentCompletedIds: string[];
}): Promise<{
  completedLessonIds: string[];
  lessonsCompleted: number;
  overallProgress: number;
}> {
  const lessonDocPath = `users/${params.uid}/lessonProgress/${params.lessonId}`;
  const lessonRef = doc(db, 'users', params.uid, 'lessonProgress', params.lessonId);

  try {
    if (params.completed) {
      const existingSnap = await getDoc(lessonRef);
      if (!existingSnap.exists()) {
        await setDoc(lessonRef, {
          userId: params.uid,
          lessonId: params.lessonId,
          courseId: params.courseId,
          completedAt: serverTimestamp(),
        });
      }
    } else {
      await deleteDoc(lessonRef);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      params.completed ? OperationType.WRITE : OperationType.DELETE,
      lessonDocPath,
    );
  }

  const nextSet = new Set(params.currentCompletedIds);
  if (params.completed) {
    nextSet.add(params.lessonId);
  } else {
    nextSet.delete(params.lessonId);
  }
  const nextCompletedIds = Array.from(nextSet);
  const summary = calculateOverallProgress(nextCompletedIds);

  const userDocPath = `users/${params.uid}`;
  try {
    await updateDoc(doc(db, 'users', params.uid), {
      lessonsCompleted: summary.completedCount,
      overallProgress: summary.percent,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userDocPath);
  }

  return {
    completedLessonIds: nextCompletedIds,
    lessonsCompleted: summary.completedCount,
    overallProgress: summary.percent,
  };
}

export async function listQuizAttempts(uid: string): Promise<QuizAttemptRecord[]> {
  const path = `users/${uid}/quizAttempts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'quizAttempts'),
      where('userId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const rawTs = data.completedAt;
      const sortMillis = rawTs instanceof Timestamp ? rawTs.toMillis() : 0;
      return {
        sortMillis,
        item: {
          id: docSnap.id,
          quizId: typeof data.quizId === 'string' ? data.quizId : '',
          quizTitle: typeof data.quizTitle === 'string' ? data.quizTitle : 'ISL Quiz',
          correctCount: typeof data.correctCount === 'number' ? data.correctCount : 0,
          totalCount: typeof data.totalCount === 'number' ? data.totalCount : 0,
          scorePercent: typeof data.scorePercent === 'number' ? data.scorePercent : 0,
          completedAtText: formatTimestamp(rawTs),
        } satisfies QuizAttemptRecord,
      };
    });
    rows.sort((a, b) => b.sortMillis - a.sortMillis);
    return rows.map((r) => r.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveQuizAttempt(params: {
  uid: string;
  quizId: string;
  quizTitle: string;
  correctCount: number;
  totalCount: number;
  scorePercent: number;
}): Promise<void> {
  const path = `users/${params.uid}/quizAttempts`;
  try {
    await addDoc(collection(db, 'users', params.uid, 'quizAttempts'), {
      userId: params.uid,
      quizId: params.quizId.slice(0, 64),
      quizTitle: params.quizTitle.slice(0, 120),
      correctCount: Math.max(0, Math.round(params.correctCount)),
      totalCount: Math.max(1, Math.round(params.totalCount)),
      scorePercent: Math.min(100, Math.max(0, Math.round(params.scorePercent))),
      completedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listAssignmentProgress(
  uid: string,
): Promise<Record<string, AssignmentProgressRecord>> {
  const path = `users/${uid}/assignmentProgress`;
  try {
    const q = query(
      collection(db, 'users', uid, 'assignmentProgress'),
      where('userId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    const result: Record<string, AssignmentProgressRecord> = {};
    for (const docSnap of snap.docs) {
      const data = docSnap.data() as Record<string, unknown>;
      const assignmentId =
        typeof data.assignmentId === 'string' ? data.assignmentId : docSnap.id;
      result[assignmentId] = {
        assignmentId,
        status: data.status === 'Completed' ? 'Completed' : 'Pending',
        reflectionNote:
          typeof data.reflectionNote === 'string' ? data.reflectionNote : '',
        updatedAtText: formatTimestamp(data.updatedAt),
      };
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAssignmentProgress(params: {
  uid: string;
  assignmentId: string;
  status: 'Pending' | 'Completed';
  reflectionNote: string;
}): Promise<void> {
  const path = `users/${params.uid}/assignmentProgress/${params.assignmentId}`;
  const ref = doc(db, 'users', params.uid, 'assignmentProgress', params.assignmentId);
  const cleanNote = params.reflectionNote.trim().slice(0, 500);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        status: params.status,
        reflectionNote: cleanNote,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: params.uid,
        assignmentId: params.assignmentId,
        status: params.status,
        reflectionNote: cleanNote,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listStudentActivities(uid: string): Promise<StudentActivity[]> {
  const path = `users/${uid}/activities`;
  try {
    const q = query(
      collection(db, 'users', uid, 'activities'),
      where('userId', '==', uid),
      limit(25),
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const rawTs = data.createdAt;
      const sortMillis = rawTs instanceof Timestamp ? rawTs.toMillis() : 0;
      const category =
        data.category === 'course' ||
        data.category === 'assignment' ||
        data.category === 'quiz' ||
        data.category === 'tutor' ||
        data.category === 'profile'
          ? data.category
          : 'profile';

      return {
        sortMillis,
        item: {
          id: docSnap.id,
          userId: typeof data.userId === 'string' ? data.userId : uid,
          title: typeof data.title === 'string' ? data.title : 'Activity',
          category,
          detail: typeof data.detail === 'string' ? data.detail : '',
          createdAtText: formatTimestamp(rawTs),
        } satisfies StudentActivity,
      };
    });

    rows.sort((a, b) => b.sortMillis - a.sortMillis);
    return rows.map((r) => r.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordStudentActivity(params: {
  uid: string;
  title: string;
  category: ActivityCategory;
  detail: string;
}): Promise<void> {
  const path = `users/${params.uid}/activities`;
  const payload = {
    userId: params.uid,
    title: params.title.trim().slice(0, 120),
    category: params.category,
    detail: params.detail.trim().slice(0, 200),
    createdAt: serverTimestamp(),
  };

  try {
    await addDoc(collection(db, 'users', params.uid, 'activities'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
