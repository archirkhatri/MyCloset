import clsx from 'clsx';
import type { Status } from '../../types';

interface BadgeProps {
  label: string;
  variant?: 'status' | 'category' | 'neutral';
  status?: Status;
  className?: string;
}

const STATUS_STYLES: Record<Status, string> = {
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'In Laundry': 'bg-blue-50 text-blue-700 border-blue-200',
  Unavailable: 'bg-surface-container-highest text-on-surface-variant border-outline-variant',
  Donated: 'bg-secondary-container text-on-secondary-container border-secondary-container',
  Archived: 'bg-error-container text-on-error-container border-error-container',
};

export default function Badge({ label, variant = 'neutral', status, className }: BadgeProps) {
  const statusStyle = status ? STATUS_STYLES[status] : '';

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm border font-medium',
        variant === 'status' && status ? statusStyle : 'bg-surface-container text-on-surface-variant border-outline-variant/50',
        className,
      )}
    >
      {label}
    </span>
  );
}
