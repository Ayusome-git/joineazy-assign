import { useMemo, useState } from 'react';
import { BarChart3, CheckSquare, FileText, Plus, Users } from 'lucide-react';
import { AdminAssignmentCard } from '../components/assignments/AdminAssignmentCard';
import { AssignmentFormModal } from '../components/assignments/AssignmentFormModal';
import { StudentStatusListModal } from '../components/assignments/StudentStatusListModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { useApp } from '../context/AppContext';
import type { Assignment, AssignmentFormValues } from '../types';
import {
  calculateAssignmentCompletion,
  getAssignmentsForAdmin,
} from '../utils/assignmentUtils';

export function AdminDashboard() {
  const {
    currentUser,
    assignments,
    submissions,
    isMutating,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  } = useApp();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null);
  const [reviewingAssignment, setReviewingAssignment] = useState<Assignment | null>(null);

  const adminAssignments = useMemo(() => {
    if (!currentUser) return [];
    return getAssignmentsForAdmin(assignments, currentUser.id);
  }, [assignments, currentUser]);

  const stats = useMemo(() => {
    const totalAssignments = adminAssignments.length;
    if (totalAssignments === 0) {
      return {
        totalAssignments: 0,
        totalAssignedSlots: 0,
        totalSubmitted: 0,
        averageCompletion: 0,
      };
    }

    let totalAssignedSlots = 0;
    let totalSubmitted = 0;
    let percentageSum = 0;

    for (const assignment of adminAssignments) {
      const completion = calculateAssignmentCompletion(assignment, submissions);
      totalAssignedSlots += completion.totalAssigned;
      totalSubmitted += completion.submittedCount;
      percentageSum += completion.percentage;
    }

    return {
      totalAssignments,
      totalAssignedSlots,
      totalSubmitted,
      averageCompletion: Math.round(percentageSum / totalAssignments),
    };
  }, [adminAssignments, submissions]);

  if (!currentUser) return null;

  const handleOpenCreate = () => {
    setEditingAssignment(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (values: AssignmentFormValues) => {
    if (editingAssignment) {
      await updateAssignment(editingAssignment.id, values);
    } else {
      await createAssignment(values);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAssignment) return;
    try {
      await deleteAssignment(deletingAssignment.id);
      setDeletingAssignment(null);
    } catch {
      // Handled via context error/toast
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Assignment Overview
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Manage assignments you created and track student submission progress.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create Assignment
        </button>
      </div>

      {/* Admin Statistics */}
      <section aria-label="Professor statistics" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Created</span>
            <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {stats.totalAssignments}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Assigned Slots</span>
            <Users className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {stats.totalAssignedSlots}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Submissions</span>
            <CheckSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-emerald-700 dark:text-emerald-400">
            {stats.totalSubmitted}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Avg Completion</span>
            <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-indigo-600 dark:text-indigo-400">
            {stats.averageCompletion}%
          </p>
        </div>
      </section>

      {/* Admin Assignment Cards */}
      <section aria-label="Created assignments" className="space-y-4">
        {adminAssignments.length === 0 ? (
          <EmptyState
            title="No assignments created"
            description="You haven't created any assignments yet."
            action={
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-sm font-medium text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create your first assignment
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {adminAssignments.map((assignment) => (
              <AdminAssignmentCard
                key={assignment.id}
                assignment={assignment}
                submissions={submissions}
                onViewSubmissions={setReviewingAssignment}
                onEdit={handleOpenEdit}
                onDelete={setDeletingAssignment}
              />
            ))}
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      <AssignmentFormModal
        isOpen={isFormOpen}
        initialAssignment={editingAssignment}
        isBusy={isMutating}
        onSubmit={handleFormSubmit}
        onClose={() => {
          setIsFormOpen(false);
          setEditingAssignment(null);
        }}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingAssignment)}
        title="Delete assignment?"
        description={
          deletingAssignment
            ? `Are you sure you want to delete "${deletingAssignment.title}"? This will permanently remove the assignment and all associated student submission status data.`
            : ''
        }
        confirmLabel="Delete Assignment"
        cancelLabel="Cancel"
        variant="danger"
        isBusy={isMutating}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingAssignment(null)}
      />

      {/* Student Submission Review Modal */}
      <StudentStatusListModal
        assignment={reviewingAssignment}
        submissions={submissions}
        onClose={() => setReviewingAssignment(null)}
      />
    </div>
  );
}
