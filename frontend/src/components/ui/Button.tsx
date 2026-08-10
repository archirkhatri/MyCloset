import clsx from 'clsx';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import Spinner from './Spinner';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: string; // material symbol name
  children?: ReactNode;
}

const variantMap = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger:
    'bg-error-container text-on-error-container border border-error-container px-6 py-3 rounded-full font-body text-subheading-caps uppercase tracking-widest transition-all duration-300 hover:bg-error hover:text-on-error active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed',
};

const sizeMap = {
  sm: '!px-4 !py-2 !text-[11px]',
  md: '',
  lg: '!px-8 !py-4 !text-sm',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={clsx(variantMap[variant], sizeMap[size], 'flex items-center justify-center gap-2', className)}
      {...props}
    >
      {loading ? (
        <Spinner size="sm" className="text-current" />
      ) : icon ? (
        <span className="material-symbols-outlined text-[18px]">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
