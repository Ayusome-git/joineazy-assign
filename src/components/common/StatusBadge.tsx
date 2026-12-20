import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import type { DisplayAssignmentStatus } from '../../types';

interface StatusBadgeProps {
  status: DisplayAssignmentStatus;
}

const STATUS_CONFIG: Record<
  DisplayAssignmentStatus,
  {
    label: string;
    classes: string;
    Icon: typeof CheckCircle2;
  }
> = {
  submitted: {
    label: 'Submitted',
    classes:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
    Icon: CheckCircle2,
  },
  pending: {
    label: 'Pending',
    classes:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70',
    Icon: Clock,
  },
  overdue: {
    label: 'Overdue',
    classes:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70',
    Icon: AlertCircle,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, classes, Icon } = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
