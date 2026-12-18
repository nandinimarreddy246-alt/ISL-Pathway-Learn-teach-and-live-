import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Save,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SAMPLE_ASSIGNMENTS, filterAssignments } from '../../utils/curriculum';

type AssignmentFilter = 'All' | 'Pending' | 'Completed';

export function AssignmentsPage() {
  const { assignmentProgress, saveAssignment } = useAuth();
  const [filter, setFilter] = useState<AssignmentFilter>('All');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setNotesById((prev) => {
      const merged = { ...prev };
      for (const [id, record] of Object.entries(assignmentProgress)) {
        if (merged[id] === undefined) {
          merged[id] = record.reflectionNote;
        }
      }
      return merged;
    });
  }, [assignmentProgress]);

  const filtered = filterAssignments(SAMPLE_ASSIGNMENTS, assignmentProgress, filter);

  const completedCount = SAMPLE_ASSIGNMENTS.filter(
    (a) => assignmentProgress[a.id]?.status === 'Completed',
  ).length;
  const pendingCount = SAMPLE_ASSIGNMENTS.length - completedCount;

  const handleSave = async (
    assignmentId: string,
    assignmentTitle: string,
    nextStatus: 'Pending' | 'Completed',
  ) => {
    const note = notesById[assignmentId] ?? assignmentProgress[assignmentId]?.reflectionNote ?? '';
    if (nextStatus === 'Completed' && note.trim().length < 8) {
      setErrorMsg(
        'Please write a short reflection note (at least 8 characters) before marking this assignment complete.',
      );
      return;
    }
    setErrorMsg(null);
    setSavingId(assignmentId);
    try {
      await saveAssignment({
        assignmentId,
        assignmentTitle,
        status: nextStatus,
        reflectionNote: note,
      });
    } catch {
      setErrorMsg('Could not save your assignment progress to Firestore.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#1E1B2E]">
            Assignments & Practice Activities
          </h2>
          <p className="text-sm text-[#5B5470] mt-1">
            Complete beginner-level reflection activities and track your progress. Your notes and completion status save to Cloud Firestore.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter assignments by status"
          className="inline-flex items-center gap-1 p-1 bg-[#F4F1FA] rounded-xl self-start md:self-auto"
        >
          {(['All', 'Pending', 'Completed'] as AssignmentFilter[]).map((tab) => {
            const count =
              tab === 'All'
                ? SAMPLE_ASSIGNMENTS.length
                : tab === 'Pending'
                  ? pendingCount
                  : completedCount;
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums min-h-[36px] ${
                  active
                    ? 'bg-white text-[#1E1B2E] shadow-sm'
                    : 'text-[#5B5470] hover:text-[#1E1B2E]'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#EAE6F3] rounded-2xl p-10 text-center shadow-sm">
          <FileText className="w-7 h-7 text-[#7C7494] mx-auto mb-2" aria-hidden="true" />
          <p className="text-sm font-medium text-[#1E1B2E]">
            No {filter.toLowerCase()} assignments
          </p>
          <p className="text-xs text-[#5B5470] mt-1">
            Switch filters above to view all activities.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((assignment) => {
            const savedRecord = assignmentProgress[assignment.id];
            const status = savedRecord?.status ?? 'Pending';
            const isCompleted = status === 'Completed';
            const currentNote =
              notesById[assignment.id] ?? savedRecord?.reflectionNote ?? '';
            const isSaving = savingId === assignment.id;

            return (
              <article
                key={assignment.id}
                className="bg-white border border-[#EAE6F3] rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#6D28D9]">
                      {assignment.courseCategory} · Sample prompt
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                        isCompleted ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-[#1E1B2E] mb-2">
                      {assignment.title}
                    </h3>
                    <p className="text-sm text-[#1E1B2E]/90 leading-relaxed">
                      {assignment.instructions}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#EAE6F3]">
                    <p className="text-xs font-semibold text-[#5B5470] mb-2">
                      Activity Checklist
                    </p>
                    <ul className="space-y-1.5 text-xs text-[#5B5470]">
                      {assignment.checklist.map((step) => (
                        <li key={step} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-[#6D28D9] mt-1.5 shrink-0"
                          />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor={`note-${assignment.id}`}
                        className="text-xs font-semibold text-[#1E1B2E]"
                      >
                        {assignment.reflectionPrompt}
                      </label>
                      <span className="text-[11px] font-mono tabular-nums text-[#7C7494] shrink-0">
                        {currentNote.length}/500
                      </span>
                    </div>
                    <textarea
                      id={`note-${assignment.id}`}
                      rows={3}
                      maxLength={500}
                      value={currentNote}
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [assignment.id]: e.target.value,
                        }))
                      }
                      placeholder="Write your beginner practice plan or reflection..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-sm text-[#1E1B2E] placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EAE6F3] flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#5B5470]">
                    <Calendar className="w-3.5 h-3.5 text-[#7C7494]" aria-hidden="true" />
                    Due {assignment.dueDate} · {assignment.estimatedTime}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        handleSave(assignment.id, assignment.title, status)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDD6EB] hover:bg-[#F5F3FA] disabled:opacity-60 text-xs font-medium text-[#1E1B2E] whitespace-nowrap shrink-0 min-h-[38px]"
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      Save Draft
                    </button>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        handleSave(
                          assignment.id,
                          assignment.title,
                          isCompleted ? 'Pending' : 'Completed',
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white'
                      }`}
                    >
                      {isSaving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {isSaving
                          ? 'Saving...'
                          : isCompleted
                            ? 'Completed (Reopen)'
                            : 'Mark Complete'}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
