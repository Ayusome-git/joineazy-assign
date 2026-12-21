import { useEffect, useId, useState } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import type { Assignment, Submission, SubmissionDetails } from '../../types';

interface MockSubmissionModalProps {
  assignment: Assignment | null;
  initialSubmission?: Submission;
  isBusy: boolean;
  onSubmit: (assignmentId: string, details: SubmissionDetails) => Promise<void>;
  onClose: () => void;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function MockSubmissionModal({
  assignment,
  initialSubmission,
  isBusy,
  onSubmit,
  onClose,
}: MockSubmissionModalProps) {
  const titleId = useId();
  const [fileName, setFileName] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const isEditing = initialSubmission?.status === 'submitted';

  useEffect(() => {
    if (!assignment) return;
    setFileName(initialSubmission?.submissionFileName ?? '');
    setUrl(initialSubmission?.submissionUrl ?? '');
    setNote(initialSubmission?.submissionNote ?? '');
    setError(null);
    setIsConfirming(false);
  }, [assignment, initialSubmission]);

  useEffect(() => {
    if (!assignment) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) {
        if (isConfirming) {
          setIsConfirming(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [assignment, isBusy, isConfirming, onClose]);

  if (!assignment) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileName(file ? file.name : '');
    setError(null);
  };

  const handleProceedToConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = url.trim();
    const trimmedNote = note.trim();

    if (!fileName && !trimmedUrl && !trimmedNote) {
      setError('Attach a file, add a submission link, or write a short note.');
      return;
    }

    if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
      setError('Please enter a valid URL starting with http:// or https://.');
      return;
    }

    setError(null);
    setIsConfirming(true);
  };

  const handleFinalSubmit = async () => {
    try {
      await onSubmit(assignment.id, {
        method: 'direct',
        fileName: fileName || undefined,
        url: url.trim() || undefined,
        note: note.trim() || undefined,
      });
      onClose();
    } catch {
      // Error feedback handled in AppContext
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-lg space-y-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id={titleId}
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {isConfirming
                ? 'Confirm Submission'
                : isEditing
                ? 'Edit Submission'
                : 'Submit Assignment'}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {assignment.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close submission dialog"
            className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isConfirming ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Are you sure you want to submit this assignment? Once submitted, it will be marked as completed and visible to your professor.
            </p>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-2 text-sm">
              {fileName && (
                <div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                    Attached File
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100 break-all">
                    <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    {fileName}
                  </span>
                </div>
              )}
              {url.trim() && (
                <div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                    Submission Link
                  </span>
                  <span className="text-blue-600 dark:text-blue-400 break-all">
                    {url.trim()}
                  </span>
                </div>
              )}
              {note.trim() && (
                <div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                    Note / Answer
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                    {note.trim()}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsConfirming(false)}
                disabled={isBusy}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
              >
                Back to edit
              </button>
              <button
                type="button"
                onClick={() => void handleFinalSubmit()}
                disabled={isBusy}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white shadow-xs disabled:opacity-60 cursor-pointer"
              >
                {isBusy ? 'Submitting...' : 'Confirm Submission'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleProceedToConfirm} className="space-y-4">
            {/* Mock File Upload */}
            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                Attach File (mock upload)
              </span>
              <label className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 px-4 py-4 text-center cursor-pointer hover:border-blue-400 dark:hover:border-blue-600 transition-colors">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                {fileName ? (
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                    <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span className="truncate max-w-[280px]">{fileName}</span>
                  </div>
                ) : (
                  <>
                    <Upload className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      Click to select a file (only the filename is saved locally)
                    </span>
                  </>
                )}
              </label>
            </div>

            {/* Optional Link */}
            <div>
              <label
                htmlFor="mock-submission-url"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
              >
                Submission Link (optional)
              </label>
              <input
                id="mock-submission-url"
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError(null);
                }}
                placeholder="https://github.com/username/project"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            {/* Optional Note / Answer */}
            <div>
              <label
                htmlFor="mock-submission-note"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
              >
                Submission Note / Answer (optional)
              </label>
              <textarea
                id="mock-submission-note"
                rows={3}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setError(null);
                }}
                placeholder="Summarize what you completed or paste your short answer..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                disabled={isBusy}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white shadow-xs disabled:opacity-60 cursor-pointer"
              >
                {isEditing ? 'Save Changes' : 'Submit Assignment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
