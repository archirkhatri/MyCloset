import clsx from 'clsx';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = { sm: 'text-[18px]', md: 'text-[24px]', lg: 'text-[36px]' };

export default function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <span
      className={clsx(
        'material-symbols-outlined animate-spin text-on-surface-variant',
        sizeMap[size],
        className,
      )}
    >
      progress_activity
    </span>
  );
}
