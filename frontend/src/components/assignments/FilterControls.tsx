import { ArrowUpDown, Calendar } from 'lucide-react';
import type { DueDateFilter } from '../../types';
import { SearchInput } from '../common/SearchInput';

export interface FilterOption<T extends string> {
  value: T;
  label: string;
}

const DUE_DATE_FILTER_OPTIONS: FilterOption<DueDateFilter>[] = [
  { value: 'all', label: 'All due dates' },
  { value: 'overdue', label: 'Past due' },
  { value: 'due-soon', label: 'Due in 7 days' },
  { value: 'later', label: 'Due later' },
];

interface FilterControlsProps<F extends string, S extends string> {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filter: F;
  onFilterChange: (value: F) => void;
  filterOptions: FilterOption<F>[];
  dueDateFilter: DueDateFilter;
  onDueDateFilterChange: (value: DueDateFilter) => void;
  sort: S;
  onSortChange: (value: S) => void;
  sortOptions: FilterOption<S>[];
}

export function FilterControls<F extends string, S extends string>({
  search,
  onSearchChange,
  searchPlaceholder,
  filter,
  onFilterChange,
  filterOptions,
  dueDateFilter,
  onDueDateFilterChange,
  sort,
  onSortChange,
  sortOptions,
}: FilterControlsProps<F, S>) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-xs">
      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
        />

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <label htmlFor="due-date-filter-select" className="sr-only">
              Filter by due date
            </label>
            <select
              id="due-date-filter-select"
              value={dueDateFilter}
              onChange={(e) => onDueDateFilterChange(e.target.value as DueDateFilter)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 cursor-pointer"
            >
              {DUE_DATE_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
            <label htmlFor="sort-select" className="sr-only">
              Sort assignments
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => onSortChange(e.target.value as S)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 cursor-pointer"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter assignments by status"
        className="flex flex-wrap items-center gap-1.5"
      >
        {filterOptions.map((opt) => {
          const active = filter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onFilterChange(opt.value)}
              aria-pressed={active}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${active
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
