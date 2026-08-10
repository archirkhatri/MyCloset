import clsx from 'clsx';
import type { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export default function Textarea({ label, error, className, ...props }: TextareaProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-label-sm text-on-surface-variant mb-1.5">{label}</label>
      )}
      <textarea
        rows={3}
        className={clsx(
          'form-input resize-none',
          error && 'border-error focus:border-error',
          className,
        )}
        {...props}
      />
      {error && <p className="text-label-sm text-error mt-1.5">{error}</p>}
    </div>
  );
}
