import { useMemo, useState } from 'react';
import { BarChart3, CheckSquare, FileText, Plus, SearchX, UserPlus, Users } from 'lucide-react';
import { AdminAssignmentCard } from '../components/assignments/AdminAssignmentCard';
import { AssignmentFormModal } from '../components/assignments/AssignmentFormModal';
import {
  FilterControls,
  type FilterOption,
} from '../components/assignments/FilterControls';
import { StudentStatusListModal } from '../components/assignments/StudentStatusListModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { RegisterStudentModal } from '../components/common/RegisterStudentModal';
import { useApp } from '../hooks/useApp';
import type {
  AdminFilterStatus,
  AdminSortOption,
  Assignment,
  AssignmentFormValues,
  DueDateFilter,
} from '../types';
import {
  calculateAssignmentCompletion,
  getAssignmentsForAdmin,
} from '../utils/assignmentUtils';
import { compareDueDates, matchesDueDateFilter } from '../utils/dateUtils';

const ADMIN_FILTER_OPTIONS: FilterOption<AdminFilterStatus>[] = [
  { value: 'all', label: 'All' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed (100%)' },
];

const ADMIN_SORT_OPTIONS: FilterOption<AdminSortOption>[] = [
  { value: 'due-asc', label: 'Due date: earliest first' },
  { value: 'due-desc', label: 'Due date: latest first' },
  { value: 'title-asc', label: 'Title: A to Z' },
  { value: 'completion-desc', label: 'Completion: highest first' },
];

export function AdminDashboard() {
  const {
    currentUser,
    assignments,
    submissions,
    isMutating,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    registerStudent,
  } = useApp();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isRegisterStudentOpen, setIsRegisterStudentOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null);
  const [reviewingAssignment, setReviewingAssignment] = useState<Assignment | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<AdminFilterStatus>('all');
  const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>('all');
  const [sort, setSort] = useState<AdminSortOption>('due-asc');

  const adminAssignments = useMemo(() => {
    if (!currentUser) return [];
    return getAssignmentsForAdmin(assignments, currentUser.id);
  }, [assignments, currentUser]);

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = adminAssignments.filter((assignment) => {
      if (query) {
        const matchesTitle = assignment.title.toLowerCase().includes(query);
        const matchesDesc = assignment.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc) return false;
      }

      if (filter !== 'all') {
        const { percentage } = calculateAssignmentCompletion(assignment, submissions);
        if (filter === 'completed' && percentage < 100) return false;
        if (filter === 'in-progress' && percentage === 100) return false;
      }

      if (!matchesDueDateFilter(assignment.dueDate, dueDateFilter)) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'due-asc') return compareDueDates(a.dueDate, b.dueDate);
      if (sort === 'due-desc') return compareDueDates(b.dueDate, a.dueDate);
      if (sort === 'completion-desc') {
        const pctA = calculateAssignmentCompletion(a, submissions).percentage;
        const pctB = calculateAssignmentCompletion(b, submissions).percentage;
        return pctB - pctA;
      }
      return a.title.localeCompare(b.title);
    });
  }, [adminAssignments, submissions, search, filter, dueDateFilter, sort]);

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

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsRegisterStudentOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Register Student
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Assignment
          </button>
        </div>
      </div>

      {/* Admin Statistics */}
      <section aria-label="Professor statistics" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Created</span>
            <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {stats.totalAssignments}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Assigned Slots</span>
            <Users className="h-4 w-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {stats.totalAssignedSlots}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Submissions</span>
            <CheckSquare className="h-4 w-4 text-green-600 dark:text-green-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-green-700 dark:text-green-400">
            {stats.totalSubmitted}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Avg Completion</span>
            <BarChart3 className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-blue-600 dark:text-blue-400">
            {stats.averageCompletion}%
          </p>
        </div>
      </section>

      {/* Admin Assignment Cards */}
      <section aria-label="Created assignments" className="space-y-4">
        {adminAssignments.length > 0 && (
          <FilterControls
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search your assignments..."
            filter={filter}
            onFilterChange={setFilter}
            filterOptions={ADMIN_FILTER_OPTIONS}
            dueDateFilter={dueDateFilter}
            onDueDateFilterChange={setDueDateFilter}
            sort={sort}
            onSortChange={setSort}
            sortOptions={ADMIN_SORT_OPTIONS}
          />
        )}

        {adminAssignments.length === 0 ? (
          <EmptyState
            title="No assignments created"
            description="You haven't created any assignments yet."
            action={
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create your first assignment
              </button>
            }
          />
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
            title="No matching assignments"
            description="No assignments match your search or selected filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilter('all');
                  setDueDateFilter('all');
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredAssignments.map((assignment) => (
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
      {isFormOpen && (
        <AssignmentFormModal
          key={editingAssignment?.id ?? 'new'}
          isOpen={isFormOpen}
          initialAssignment={editingAssignment}
          isBusy={isMutating}
          onSubmit={handleFormSubmit}
          onClose={() => {
            setIsFormOpen(false);
            setEditingAssignment(null);
          }}
        />
      )}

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
      {reviewingAssignment && (
        <StudentStatusListModal
          key={reviewingAssignment.id}
          assignment={reviewingAssignment}
          submissions={submissions}
          onClose={() => setReviewingAssignment(null)}
        />
      )}

      {/* Register Student Modal */}
      {isRegisterStudentOpen && (
        <RegisterStudentModal
          isOpen={isRegisterStudentOpen}
          isBusy={isMutating}
          onRegister={registerStudent}
          onClose={() => setIsRegisterStudentOpen(false)}
        />
      )}
    </div>
  );
}
