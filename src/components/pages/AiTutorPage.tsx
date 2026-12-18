import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  Bot,
  CheckCircle2,
  ExternalLink,
  Hand,
  Info,
  Loader2,
  Search,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { sendTutorMessage, type TutorChatMode } from '../../services/aiTutorClient';
import { recordStudentActivity } from '../../services/studentService';
import type { ChatMessage, VerifiedReferenceItem } from '../../types/isl';
import {
  INITIAL_TUTOR_MESSAGES,
  calculateOverallProgress,
} from '../../utils/curriculum';
import {
  isSignLookupQuery,
  searchVerifiedReferences,
} from '../../utils/curriculumGrounding';
import { PracticeExercisePanel } from '../tutor/PracticeExercisePanel';

interface AiTutorPageProps {
  onOpenCourse: (courseId: string, lessonId?: string) => void;
}

const SUGGESTED_QUESTIONS = [
  'How do I introduce myself in ISL?',
  'How do I sign Hello?',
  'Explain the ISL manual alphabet.',
  'How are questions structured in ISL?',
  'Explain Deaf culture etiquette.',
  'Give me a beginner-level ISL quiz.',
];

type WorkspaceTab = 'chat' | 'explain-sign' | 'practice';

export function AiTutorPage({ onOpenCourse }: AiTutorPageProps) {
  const { user, profile, completedLessonIds } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_TUTOR_MESSAGES);
  const [draft, setDraft] = useState('');
  const [signQueryDraft, setSignQueryDraft] = useState('');
  const [mode, setMode] = useState<TutorChatMode>('tutor');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('chat');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saveStudyNotes, setSaveStudyNotes] = useState(false);
  const [referenceQuery, setReferenceQuery] = useState('');
  const [quizTriggerNonce, setQuizTriggerNonce] = useState(0);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const enrolledIds = profile?.enrolledCourseIds ?? ['greetings'];
  const progressSummary = calculateOverallProgress(completedLessonIds);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const referenceResults = useMemo<VerifiedReferenceItem[]>(() => {
    return searchVerifiedReferences(referenceQuery, {
      completedLessonIds,
      limit: 6,
    });
  }, [referenceQuery, completedLessonIds]);

  const submitPrompt = async (rawPrompt: string, explicitMode?: TutorChatMode) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed || sending) return;

    if (trimmed.toLowerCase() === 'give me a beginner-level isl quiz.') {
      setActiveTab('practice');
      setQuizTriggerNonce((n) => n + 1);
      return;
    }

    setErrorMsg(null);
    setActiveTab('chat');
    setReferenceQuery(trimmed);

    const effectiveMode: TutorChatMode =
      explicitMode ?? (isSignLookupQuery(trimmed) ? 'explain-sign' : mode);

    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const studentMsg: ChatMessage = {
      id: `stu-${Date.now()}`,
      sender: 'student',
      content: trimmed,
      timestamp: nowLabel,
    };

    const recentHistory = messages
      .filter((m) => !m.isPreviewNotice)
      .slice(-6)
      .map((m) => ({
        role: m.sender === 'student' ? ('user' as const) : ('assistant' as const),
        text: m.content,
      }));

    setMessages((prev) => [...prev, studentMsg]);
    setSending(true);

    try {
      const response = await sendTutorMessage({
        user,
        message: trimmed,
        mode: effectiveMode,
        history: recentHistory,
        completedLessonIds,
        enrolledCourseIds: enrolledIds,
        learningTrack: profile?.learningTrack,
      });

      const replyTime = new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });

      const tutorMsg: ChatMessage = {
        id: `tut-${Date.now()}`,
        sender: 'tutor',
        content: response.answer,
        timestamp: replyTime,
        signExplanation: response.signExplanation,
        verifiedPoints: response.verifiedPoints,
        generalGuidancePoints: response.generalGuidancePoints,
        uncertaintyNote: response.uncertaintyNote,
        recommendedLessons: response.recommendedLessons,
        referencedResources: response.referencedResources,
        suggestedFollowUps: response.suggestedFollowUps,
      };

      setMessages((prev) => [...prev, tutorMsg]);

      if (saveStudyNotes && user) {
        void recordStudentActivity({
          uid: user.uid,
          title: 'AI Tutor Study Session',
          category: 'tutor',
          detail: `Topic: ${trimmed.slice(0, 120)}`,
        }).catch(() => {});
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not reach the Gemini AI Tutor right now.',
      );
    } finally {
      setSending(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    const text = draft;
    setDraft('');
    void submitPrompt(text);
  };

  const handleExplainSignSubmit = (e: FormEvent) => {
    e.preventDefault();
    const word = signQueryDraft.trim();
    if (!word || sending) return;
    setSignQueryDraft('');
    void submitPrompt(`How do I sign "${word}" in Indian Sign Language?`, 'explain-sign');
  };

  const handlePracticeLog = (focusLabel: string) => {
    if (saveStudyNotes && user) {
      void recordStudentActivity({
        uid: user.uid,
        title: 'AI Practice Exercise',
        category: 'tutor',
        detail: `Generated study practice: ${focusLabel}`,
      }).catch(() => {});
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Workspace Header */}
      <div className="bg-white border border-[#EAE6F3] rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#1E1B2E]">
              ISL Pathway AI Tutor
            </h2>
            <p className="text-xs sm:text-sm text-[#5B5470] mt-0.5">
              Text-based study assistant grounded in verified ISLRTC & NCERT curriculum ·{' '}
              <span className="tabular-nums">
                {progressSummary.completedCount}/{progressSummary.totalCount}
              </span>{' '}
              lessons completed
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#5B5470] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={saveStudyNotes}
            onChange={(e) => setSaveStudyNotes(e.target.checked)}
            className="rounded border-[#C7B8EA] text-[#6D28D9] focus:ring-[#6D28D9]"
          />
          <span>Save session topics to my activity log</span>
        </label>
      </div>

      {/* Workspace Tabs */}
      <div
        role="tablist"
        aria-label="AI Tutor study tools"
        className="bg-white border border-[#EAE6F3] rounded-2xl p-1.5 flex flex-wrap items-center gap-1.5 shadow-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'chat'}
          onClick={() => setActiveTab('chat')}
          className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'chat'
              ? 'bg-[#6D28D9] text-white'
              : 'text-[#5B5470] hover:bg-[#FAF9FC] hover:text-[#1E1B2E]'
          }`}
        >
          <Bot className="w-4 h-4" aria-hidden="true" />
          <span>AI Tutor Chat</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'explain-sign'}
          onClick={() => setActiveTab('explain-sign')}
          className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'explain-sign'
              ? 'bg-[#6D28D9] text-white'
              : 'text-[#5B5470] hover:bg-[#FAF9FC] hover:text-[#1E1B2E]'
          }`}
        >
          <Hand className="w-4 h-4" aria-hidden="true" />
          <span>Explain a Sign</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'practice'}
          onClick={() => setActiveTab('practice')}
          className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'practice'
              ? 'bg-[#6D28D9] text-white'
              : 'text-[#5B5470] hover:bg-[#FAF9FC] hover:text-[#1E1B2E]'
          }`}
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Practice Generator</span>
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8">
          {activeTab === 'practice' ? (
            <PracticeExercisePanel
              user={user}
              completedLessonIds={completedLessonIds}
              enrolledCourseIds={enrolledIds}
              learningTrack={profile?.learningTrack}
              autoTriggerNonce={quizTriggerNonce}
              onOpenLesson={onOpenCourse}
              onRecordPracticeGenerated={handlePracticeLog}
            />
          ) : (
            <div className="space-y-4">
              {/* Dedicated Explain-a-Sign Form when tab is active */}
              {activeTab === 'explain-sign' && (
                <form
                  onSubmit={handleExplainSignSubmit}
                  className="bg-white border border-[#EAE6F3] rounded-2xl p-5 shadow-sm space-y-3"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[#1E1B2E]">
                      Explain a Sign (Text Reference Lookup)
                    </h3>
                    <p className="text-xs text-[#5B5470] mt-0.5 leading-relaxed">
                      Enter an English word or phrase to see its beginner ISL context, alternative usage notes, and verified ISLRTC/NCERT lesson references. If a step-by-step physical demonstration is not verified in our reference material, the tutor will tell you honestly.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <label htmlFor="explain-sign-input" className="sr-only">
                      English word or phrase
                    </label>
                    <input
                      id="explain-sign-input"
                      type="text"
                      value={signQueryDraft}
                      onChange={(e) => setSignQueryDraft(e.target.value)}
                      disabled={sending}
                      maxLength={120}
                      placeholder="Enter a word or phrase (e.g., Hello, Thank you, Water, My name is...)"
                      className="flex-1 px-4 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
                    />
                    <button
                      type="submit"
                      disabled={!signQueryDraft.trim() || sending}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-50 text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap shrink-0"
                    >
                      <Hand className="w-4 h-4" aria-hidden="true" />
                      <span>Explain Sign</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Chat Card */}
              <div className="bg-white border border-[#EAE6F3] rounded-2xl shadow-sm flex flex-col h-[620px] overflow-hidden">
                {/* Topic Mode Strip */}
                <div className="px-5 py-3 border-b border-[#EAE6F3] bg-[#FAF9FC] flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#5B5470] mr-1">Focus:</span>
                  {(
                    [
                      { id: 'tutor', label: 'General ISL' },
                      { id: 'explain-sign', label: 'Explain a Sign' },
                      { id: 'grammar', label: 'ISL Grammar' },
                      { id: 'etiquette', label: 'Deaf Culture' },
                      { id: 'revision', label: 'Lesson Revision' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        mode === item.id
                          ? 'bg-[#EDE9FE] text-[#5B21B6]'
                          : 'text-[#5B5470] hover:bg-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Conversation History */}
                <div
                  aria-label="Tutor conversation history"
                  className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#FAF9FC]/50"
                >
                  {messages.map((message) => {
                    const isStudent = message.sender === 'student';
                    return (
                      <div
                        key={message.id}
                        className={`flex items-start gap-3 ${
                          isStudent ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isStudent
                              ? 'bg-[#6D28D9] text-white'
                              : 'bg-[#EDE9FE] text-[#6D28D9]'
                          }`}
                        >
                          {isStudent ? (
                            <User className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Bot className="w-4 h-4" aria-hidden="true" />
                          )}
                        </div>

                        <div
                          className={`max-w-[88%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed space-y-3 ${
                            isStudent
                              ? 'bg-[#6D28D9] text-white'
                              : 'bg-white border border-[#EAE6F3] text-[#1E1B2E]'
                          }`}
                        >
                          <p className="whitespace-pre-line">{message.content}</p>

                          {/* Sign Context & Verification Card */}
                          {!isStudent && message.signExplanation && (
                            <div className="p-3.5 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] space-y-2 text-xs">
                              <p className="font-semibold text-[#1E1B2E]">
                                Phrase: {message.signExplanation.wordOrPhrase}
                              </p>
                              <p className="text-[#5B5470] leading-relaxed">
                                {message.signExplanation.islContext}
                              </p>

                              {message.signExplanation.isVerified &&
                                message.signExplanation.steps.length > 0 && (
                                  <ol className="list-decimal list-inside space-y-1 text-[#1E1B2E]/90">
                                    {message.signExplanation.steps.map((step, sIdx) => (
                                      <li key={sIdx}>{step}</li>
                                    ))}
                                  </ol>
                                )}

                              {message.signExplanation.alternativeUsages.length > 0 && (
                                <div className="pt-1 border-t border-[#EAE6F3]">
                                  <p className="font-medium text-[#5B5470] mb-1">
                                    Context & Alternative Usage:
                                  </p>
                                  <ul className="space-y-1 text-[#5B5470]">
                                    {message.signExplanation.alternativeUsages.map(
                                      (usage, uIdx) => (
                                        <li key={uIdx} className="flex items-start gap-2">
                                          <span
                                            aria-hidden="true"
                                            className="w-1 h-1 rounded-full bg-[#6D28D9] mt-1.5 shrink-0"
                                          />
                                          <span>{usage}</span>
                                        </li>
                                      ),
                                    )}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Verified Curriculum Grounding */}
                          {!isStudent &&
                            message.verifiedPoints &&
                            message.verifiedPoints.length > 0 && (
                              <div className="p-3 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] space-y-1.5">
                                <p className="text-[11px] font-semibold text-[#6D28D9] flex items-center gap-1.5">
                                  <CheckCircle2
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Verified ISLRTC & NCERT Reference</span>
                                </p>
                                <ul className="space-y-1 text-xs text-[#1E1B2E]/90">
                                  {message.verifiedPoints.map((pt, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                      <span
                                        aria-hidden="true"
                                        className="w-1 h-1 rounded-full bg-[#6D28D9] mt-1.5 shrink-0"
                                      />
                                      <span>{pt}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                          {/* General Study Guidance */}
                          {!isStudent &&
                            message.generalGuidancePoints &&
                            message.generalGuidancePoints.length > 0 && (
                              <div className="space-y-1">
                                <p className="text-[11px] font-semibold text-[#5B5470]">
                                  General Guidance
                                </p>
                                <ul className="space-y-1 text-xs text-[#5B5470]">
                                  {message.generalGuidancePoints.map((pt, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                      <span
                                        aria-hidden="true"
                                        className="w-1 h-1 rounded-full bg-[#968EAE] mt-1.5 shrink-0"
                                      />
                                      <span>{pt}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                          {/* Uncertainty Notice */}
                          {!isStudent && message.uncertaintyNote && (
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2">
                              <Info
                                className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{message.uncertaintyNote}</span>
                            </div>
                          )}

                          {/* Recommended Lessons */}
                          {!isStudent &&
                            message.recommendedLessons &&
                            message.recommendedLessons.length > 0 && (
                              <div className="pt-2 border-t border-[#EAE6F3] space-y-2">
                                <p className="text-[11px] font-semibold text-[#1E1B2E]">
                                  Recommended Course Lessons
                                </p>
                                <div className="space-y-1.5">
                                  {message.recommendedLessons.map((rec) => (
                                    <div
                                      key={rec.lessonId}
                                      className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3]"
                                    >
                                      <div className="min-w-0 flex-1">
                                        <p className="text-xs font-semibold text-[#1E1B2E]">
                                          {rec.lessonTitle}
                                        </p>
                                        <p className="text-[11px] text-[#5B5470]">
                                          {rec.courseTitle} · {rec.reason}
                                        </p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onOpenCourse(rec.courseId, rec.lessonId)
                                        }
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-[11px] font-medium whitespace-nowrap shrink-0"
                                      >
                                        <BookOpen
                                          className="w-3 h-3"
                                          aria-hidden="true"
                                        />
                                        <span>Open Lesson</span>
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Follow-up Prompts */}
                          {!isStudent &&
                            message.suggestedFollowUps &&
                            message.suggestedFollowUps.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {message.suggestedFollowUps.map((followUp) => (
                                  <button
                                    key={followUp}
                                    type="button"
                                    disabled={sending}
                                    onClick={() => void submitPrompt(followUp)}
                                    className="text-[11px] px-2.5 py-1 rounded-lg bg-[#F4F1FA] hover:bg-[#EDE9FE] text-[#5B21B6] transition-colors text-left"
                                  >
                                    {followUp}
                                  </button>
                                ))}
                              </div>
                            )}

                          <p
                            className={`text-[11px] font-mono tabular-nums ${
                              isStudent ? 'text-violet-200' : 'text-[#7C7494]'
                            }`}
                          >
                            {message.timestamp}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {sending && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      </div>
                      <div className="rounded-2xl px-4 py-3 bg-white border border-[#EAE6F3] text-xs text-[#5B5470]">
                        Checking verified ISLRTC & NCERT curriculum references and preparing your response...
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* Error Banner */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="mx-4 mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Suggested Questions + Input Bar */}
                <div className="p-4 border-t border-[#EAE6F3] bg-white space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#5B5470] mr-1">
                      Suggested:
                    </span>
                    {SUGGESTED_QUESTIONS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={sending}
                        onClick={() => void submitPrompt(prompt)}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-[#F4F1FA] hover:bg-[#EDE9FE] disabled:opacity-50 text-[#5B21B6] transition-colors text-left"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleChatSubmit} className="flex items-center gap-2.5">
                    <label htmlFor="ai-tutor-input" className="sr-only">
                      Ask a question about Indian Sign Language
                    </label>
                    <input
                      id="ai-tutor-input"
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      disabled={sending}
                      maxLength={1000}
                      placeholder="Ask about ISL grammar, signing words, Deaf culture, or existing lessons..."
                      className="flex-1 px-4 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim() || sending}
                      aria-label="Send message"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-50 text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap shrink-0"
                    >
                      {sending ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Send</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Companion Column: Approved ISLRTC & NCERT Lesson References */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#EAE6F3] rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#1E1B2E]">
                Verified ISLRTC & NCERT References
              </h3>
              <p className="text-xs text-[#5B5470] mt-1 leading-relaxed">
                Approved lessons and official resources used to ground AI Tutor explanations.
              </p>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-[#7C7494] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <label htmlFor="reference-search" className="sr-only">
                Search verified ISL course references
              </label>
              <input
                id="reference-search"
                type="search"
                value={referenceQuery}
                onChange={(e) => setReferenceQuery(e.target.value)}
                placeholder="Filter references (hello, alphabet, grammar...)"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none min-h-[42px]"
              />
            </div>

            {referenceResults.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#FAF9FC] border border-dashed border-[#C7B8EA] text-center space-y-2">
                <p className="text-xs font-medium text-[#1E1B2E]">
                  No course reference matched &ldquo;{referenceQuery}&rdquo;
                </p>
                <p className="text-xs text-[#5B5470] leading-relaxed">
                  Consult a qualified ISL instructor or the official ISLRTC portal for terms outside our beginner lessons.
                </p>
                <a
                  href="https://islrtc.nic.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6]"
                >
                  <span>Visit ISLRTC Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {referenceResults.map((ref) => (
                  <article
                    key={ref.id}
                    className="p-3.5 rounded-xl bg-[#FAF9FC] border border-[#EAE6F3] space-y-2"
                  >
                    <p
                      className={`text-[11px] font-medium ${
                        ref.coverage === 'supplementary'
                          ? 'text-amber-700'
                          : 'text-[#6D28D9]'
                      }`}
                    >
                      {ref.coverage === 'direct'
                        ? 'Direct Course Reference'
                        : ref.coverage === 'supplementary'
                          ? 'Supplementary Reference'
                          : 'Official ISLRTC Portal'}
                    </p>
                    <h4 className="text-xs font-semibold text-[#1E1B2E] leading-snug">
                      {ref.title}
                    </h4>
                    <p className="text-xs text-[#5B5470] leading-relaxed">
                      {ref.summary}
                    </p>
                    <p className="text-[11px] text-[#7C7494]">
                      Source: {ref.sourceAttribution}
                    </p>
                    <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE6F3]">
                      <button
                        type="button"
                        onClick={() => onOpenCourse(ref.courseId, ref.lessonId)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6]"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Lesson {ref.lessonNumber}</span>
                      </button>
                      <a
                        href={ref.resourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#5B5470] hover:text-[#1E1B2E]"
                      >
                        <span>Source Link</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
