export type NavPage =
  | 'dashboard'
  | 'my-classes'
  | 'courses'
  | 'assignments'
  | 'quizzes'
  | 'ai-tutor'
  | 'my-progress'
  | 'settings';

export type LearningTrack =
  | 'Beginner Foundations'
  | 'Conversational ISL'
  | 'Academic & Workplace';

export type AvatarColor = 'violet' | 'indigo' | 'plum' | 'amethyst';

export type ActivityCategory = 'course' | 'assignment' | 'quiz' | 'tutor' | 'profile';

export interface StudentProfile {
  uid: string;
  fullName: string;
  email: string;
  bio: string;
  learningTrack: LearningTrack;
  dailyGoalMinutes: number;
  avatarColor: AvatarColor;
  streakDays: number;
  lessonsCompleted: number;
  overallProgress: number;
  enrolledCourseIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentActivity {
  id: string;
  userId: string;
  title: string;
  category: ActivityCategory;
  detail: string;
  createdAtText: string;
}

export interface IslrtcVideoSlot {
  status: 'placeholder' | 'verified';
  coverage: 'direct' | 'supplementary' | 'placeholder';
  title: string;
  expectedSource: string;
  referenceNote: string;
  attribution?: string;
  watchUrl?: string;
  embedUrl?: string;
}

export interface AdditionalResourceItem {
  title: string;
  source: string;
  description: string;
  url?: string;
}

export interface LessonItem {
  id: string;
  courseId: string;
  lessonNumber: number;
  title: string;
  duration: string;
  introduction?: string;
  objectives: string[];
  explanation: string[];
  practiceFocus: string;
  islrtcVideo: IslrtcVideoSlot;
  supplementaryVideos?: IslrtcVideoSlot[];
  additionalResources?: AdditionalResourceItem[];
  expertMaterialNotice?: string;
}

export interface CourseCategory {
  id: string;
  title: string;
  description: string;
  level: string;
  estimatedHours: string;
  lessons: LessonItem[];
}

export interface ClassSession {
  id: string;
  courseTitle: string;
  instructor: string;
  schedule: string;
  format: string;
  status: 'Active' | 'Upcoming';
  nextTopic: string;
}

export interface AssignmentItem {
  id: string;
  title: string;
  courseCategory: string;
  instructions: string;
  reflectionPrompt: string;
  checklist: string[];
  dueDate: string;
  estimatedTime: string;
}

export interface AssignmentProgressRecord {
  assignmentId: string;
  status: 'Pending' | 'Completed';
  reflectionNote: string;
  updatedAtText: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizItem {
  id: string;
  title: string;
  category: string;
  level: string;
  timeLimit: string;
  description: string;
  questions: QuizQuestion[];
}

export interface QuizAttemptRecord {
  id: string;
  quizId: string;
  quizTitle: string;
  correctCount: number;
  totalCount: number;
  scorePercent: number;
  completedAtText: string;
}

export interface VerifiedReferenceItem {
  id: string;
  title: string;
  coverage: 'direct' | 'supplementary' | 'official-portal';
  sourceAttribution: string;
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonNumber: number;
  lessonTitle: string;
  summary: string;
  resourceUrl: string;
}

export interface SignExplanationDetail {
  wordOrPhrase: string;
  isVerified: boolean;
  islContext: string;
  steps: string[];
  handshape?: string;
  movement?: string;
  palmOrientation?: string;
  facialExpression?: string;
  alternativeUsages: string[];
}

export interface TutorRecommendedLesson {
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  reason: string;
}

export interface TutorResponsePayload {
  answer: string;
  signExplanation?: SignExplanationDetail;
  verifiedPoints: string[];
  generalGuidancePoints: string[];
  uncertaintyNote?: string;
  recommendedLessons: TutorRecommendedLesson[];
  referencedResources: VerifiedReferenceItem[];
  suggestedFollowUps: string[];
  model: string;
}

export type PracticeMode =
  | 'mcq'
  | 'vocabulary'
  | 'short-exercise'
  | 'lesson-summary'
  | 'conversation';

export interface AiPracticeQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  recommendedCourseId: string;
  recommendedLessonId: string;
  recommendedLessonTitle: string;
}

export interface AiVocabularyItem {
  id: string;
  term: string;
  contextNote: string;
  selfCheckPrompt: string;
  verifiedAnswer: string;
  recommendedCourseId: string;
  recommendedLessonId: string;
  recommendedLessonTitle: string;
}

export interface AiShortExercise {
  id: string;
  prompt: string;
  hint: string;
  sampleAnswer: string;
  explanation: string;
  recommendedCourseId: string;
  recommendedLessonId: string;
  recommendedLessonTitle: string;
}

export interface AiLessonSummaryData {
  overview: string;
  keyTakeaways: string[];
  practicePrompt: string;
  modelAnswer: string;
  recommendedCourseId: string;
  recommendedLessonId: string;
  recommendedLessonTitle: string;
}

export interface AiConversationPractice {
  scenarioTitle: string;
  settingDescription: string;
  dialogueTurns: Array<{
    speaker: string;
    message: string;
    etiquetteOrGrammarNote: string;
  }>;
  checkQuestion: string;
  checkOptions: string[];
  correctOptionIndex: number;
  checkExplanation: string;
  recommendedCourseId: string;
  recommendedLessonId: string;
  recommendedLessonTitle: string;
}

export interface AiPracticeSet {
  mode: PracticeMode;
  title: string;
  focusLabel: string;
  disclaimer: string;
  questions: AiPracticeQuestion[];
  vocabularyItems: AiVocabularyItem[];
  shortExercises: AiShortExercise[];
  lessonSummary?: AiLessonSummaryData;
  conversationPractice?: AiConversationPractice;
  groundedResources: VerifiedReferenceItem[];
  model: string;
}

export interface ChatMessage {
  id: string;
  sender: 'student' | 'tutor';
  content: string;
  timestamp: string;
  isPreviewNotice?: boolean;
  signExplanation?: SignExplanationDetail;
  verifiedPoints?: string[];
  generalGuidancePoints?: string[];
  uncertaintyNote?: string;
  recommendedLessons?: TutorRecommendedLesson[];
  referencedResources?: VerifiedReferenceItem[];
  suggestedFollowUps?: string[];
}

