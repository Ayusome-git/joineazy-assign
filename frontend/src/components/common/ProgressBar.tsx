interface ProgressBarProps {
  percentage: number;
  label?: string;
  tone?: 'blue' | 'green';
}

export function ProgressBar({
  percentage,
  label = 'Completion progress',
  tone = 'blue',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const fillClass =
    clamped === 100 || tone === 'green'
      ? 'bg-green-600 dark:bg-green-500'
      : 'bg-blue-600 dark:bg-blue-500';

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ease-out ${fillClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
