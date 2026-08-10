import clsx from 'clsx';
import type { SelectHTMLAttributes } from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
}

export default function Select({
  label,
  options,
  placeholder,
  error,
  className,
  ...props
}: SelectProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-label-sm text-on-surface-variant mb-1.5">{label}</label>
      )}
      <div className="relative">
        <select
          className={clsx(
            'form-input appearance-none pr-9 cursor-pointer',
            error && 'border-error focus:border-error',
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant pointer-events-none">
          expand_more
        </span>
      </div>
      {error && <p className="text-label-sm text-error mt-1.5">{error}</p>}
    </div>
  );
}
