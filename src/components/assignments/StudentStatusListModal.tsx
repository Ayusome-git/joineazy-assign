import { useEffect, useId, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Assignment, Submission } from '../../types';
import {
  calculateAssignmentCompletion,
  getStudentSubmission,
} from '../../utils/assignmentUtils';
import {
  formatDueDate,
  formatTimestamp,
  getDisplayStatus,
} from '../../utils/dateUtils';
import { ProgressBar } from '../common/ProgressBar';
import { StatusBadge } from '../common/StatusBadge';

interface StudentStatusListModalProps {
  assignment: Assignment | null;
  submissions: Submission[];
  onClose: () => void;
}

export function StudentStatusListModal({
  assignment,
  submissions,
  onClose,
}: StudentStatusListModalProps) {
  const { users } = useApp();
  const titleId = useId();
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedStudentId(null);
  }, [assignment]);

  useEffect(() => {
    if (!assignment) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedStudentId) {
          setSelectedStudentId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [assignment, selectedStudentId, onClose]);

  if (!assignment) return null;

  const { totalAssigned, submittedCount, percentage } =
    calculateAssignmentCompletion(assignment, submissions);

  const studentRows = assignment.assignedStudentIds.map((studentId) => {
    const user = users.find((u) => u.id === studentId);
    const submission = getStudentSubmission(submissions, assignment.id, studentId);
    const rawStatus = submission?.status ?? 'not-submitted';
    const displayStatus = getDisplayStatus(assignment.dueDate, rawStatus);

    return {
      studentId,
      name: user?.name ?? studentId,
      email: user?.email ?? '',
      displayStatus,
      submittedAt: submission?.submittedAt,
      submissionMethod: submission?.submissionMethod,
      submissionFileName: submission?.submissionFileName,
      submissionUrl: submission?.submissionUrl,
      submissionNote: submission?.submissionNote,
    };
  });

  const selectedRow = selectedStudentId
    ? studentRows.find((r) => r.studentId === selectedStudentId) ?? null
    : null;

  const handleDownloadReceipt = (row: (typeof studentRows)[number]) => {
    const lines = [
      'Joineazy Assign — Mock Submission Receipt',
      '==========================================',
      `Assignment: ${assignment.title}`,
      `Due Date: ${formatDueDate(assignment.dueDate)}`,
      `Student: ${row.name} (${row.email})`,
      `Status: ${row.displayStatus}`,
      `Submitted At: ${row.submittedAt ? formatTimestamp(row.submittedAt) : 'N/A'}`,
      `Method: ${row.submissionMethod === 'direct' ? 'Direct In-App Upload' : 'Confirmed via Drive Link'}`,
      row.submissionFileName ? `Attached File: ${row.submissionFileName}` : null,
      row.submissionUrl ? `Submission URL: ${row.submissionUrl}` : null,
      row.submissionNote ? `\nNote / Answer:\n${row.submissionNote}` : null,
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    const safeName = row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    anchor.download = `${safeName}-submission-receipt.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
  };

  const renderSubmissionCell = (row: (typeof studentRows)[number]) => {
    if (row.displayStatus !== 'submitted') {
      return <span className="text-xs text-slate-400">—</span>;
    }

    const label = row.submissionFileName
      ? row.submissionFileName
      : row.submissionMethod === 'direct'
      ? 'View submission'
      : 'Drive confirmed';

    return (
      <div className="space-y-1 text-xs">
        <button
          type="button"
          onClick={() => setSelectedStudentId(row.studentId)}
          className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer text-left break-all"
        >
          {row.submissionFileName && (
            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{label}</span>
        </button>
        {row.submissionNote && (
          <p className="text-slate-500 dark:text-slate-400 line-clamp-1">
            {row.submissionNote}
          </p>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="space-y-1">
            <h2
              id={titleId}
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {assignment.title}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Due {formatDueDate(assignment.dueDate)}
              </span>
              <a
                href={assignment.driveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>Assignment Drive Link</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission review"
            className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5">
          {selectedRow ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to all students
              </button>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {selectedRow.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedRow.email}
                    </p>
                  </div>
                  <StatusBadge status={selectedRow.displayStatus} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">
                      Submission Method
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {selectedRow.submissionMethod === 'direct'
                        ? 'Direct in-app mock submission'
                        : 'Confirmed via Google Drive link'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">
                      Submitted At
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {selectedRow.submittedAt
                        ? formatTimestamp(selectedRow.submittedAt)
                        : '—'}
                    </span>
                  </div>
                </div>

                {selectedRow.submissionFileName && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Attached File
                    </p>
                    <p className="inline-flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100 break-all">
                      <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                      {selectedRow.submissionFileName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Mock upload — binary files are not stored on a backend server in this frontend-only demo.
                    </p>
                  </div>
                )}

                {selectedRow.submissionUrl && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Submission Link
                    </p>
                    <a
                      href={selectedRow.submissionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline break-all"
                    >
                      <span>{selectedRow.submissionUrl}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                )}

                {selectedRow.submissionNote && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Student Note / Answer
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {selectedRow.submissionNote}
                    </p>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadReceipt(selectedRow)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-medium text-white cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download submission receipt
                  </button>
                  {selectedRow.submissionMethod !== 'direct' && (
                    <a
                      href={assignment.driveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                    >
                      <span>Open Drive folder</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Assignment Description */}
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {assignment.description}
              </p>

              {/* Completion Summary */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {submittedCount} of {totalAssigned} students submitted
                  </span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {percentage}%
                  </span>
                </div>
                <ProgressBar
                  percentage={percentage}
                  label={`Completion: ${percentage}%`}
                  tone={percentage === 100 ? 'green' : 'blue'}
                />
              </div>

              {studentRows.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
                  No students are currently assigned to this assignment.
                </p>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden sm:block overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <tr>
                          <th scope="col" className="px-4 py-3 font-medium">
                            Student
                          </th>
                          <th scope="col" className="px-4 py-3 font-medium">
                            Status
                          </th>
                          <th scope="col" className="px-4 py-3 font-medium">
                            Submission
                          </th>
                          <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">
                            Submitted At
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {studentRows.map((row) => (
                          <tr
                            key={row.studentId}
                            className="bg-white dark:bg-slate-900 align-top"
                          >
                            <td className="px-4 py-3">
                              <p className="font-medium text-slate-900 dark:text-slate-100">
                                {row.name}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {row.email}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={row.displayStatus} />
                            </td>
                            <td className="px-4 py-3 max-w-[240px]">
                              {renderSubmissionCell(row)}
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              {row.displayStatus === 'submitted' && row.submittedAt
                                ? formatTimestamp(row.submittedAt)
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Stacked Cards */}
                  <div className="sm:hidden space-y-2.5">
                    {studentRows.map((row) => (
                      <div
                        key={row.studentId}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {row.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {row.email}
                            </p>
                          </div>
                          <StatusBadge status={row.displayStatus} />
                        </div>
                        {row.displayStatus === 'submitted' && (
                          <div className="pt-1 border-t border-slate-100 dark:border-slate-800 space-y-1">
                            {renderSubmissionCell(row)}
                            {row.submittedAt && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                Submitted: {formatTimestamp(row.submittedAt)}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 dark:border-slate-800 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
