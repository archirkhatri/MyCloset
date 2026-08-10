import clsx from 'clsx';
import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: string;
}

export default function Input({ label, error, icon, className, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-label-sm text-on-surface-variant mb-1.5">{label}</label>
      )}
      <div className="relative">
        {icon && (
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant pointer-events-none">
            {icon}
          </span>
        )}
        <input
          className={clsx(
            'form-input',
            icon && 'pl-10',
            error && 'border-error focus:border-error',
            className,
          )}
          {...props}
        />
      </div>
      {error && <p className="text-label-sm text-error mt-1.5">{error}</p>}
    </div>
  );
}
