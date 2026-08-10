import { useState } from 'react';
import clsx from 'clsx';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
}

export default function ImageWithFallback({ src, alt, className }: ImageWithFallbackProps) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className={clsx(
          'bg-surface-container-low flex items-center justify-center',
          className,
        )}
      >
        <span className="material-symbols-outlined text-3xl text-on-surface-variant/40">
          image_not_supported
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setErrored(true)}
      className={clsx('object-cover', className)}
    />
  );
}
