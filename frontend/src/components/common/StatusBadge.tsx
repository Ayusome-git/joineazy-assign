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
  acknowledged: {
    label: 'Acknowledged',
    classes:
      'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/50 dark:text-green-300 dark:border-green-800/70',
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
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/70',
    Icon: AlertCircle,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, classes, Icon } = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
