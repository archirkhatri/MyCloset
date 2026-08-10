import clsx from 'clsx';

interface FavoriteButtonProps {
  favorite: boolean;
  onClick: (e: React.MouseEvent) => void;
  loading?: boolean;
  className?: string;
}

export default function FavoriteButton({
  favorite,
  onClick,
  loading = false,
  className,
}: FavoriteButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={clsx(
        'p-1.5 rounded-full transition-all duration-200',
        favorite
          ? 'text-error hover:bg-error-container'
          : 'text-on-surface-variant hover:text-error hover:bg-error-container/50',
        className,
      )}
      aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <span
        className={clsx(
          'material-symbols-outlined text-[20px]',
          favorite && 'icon-filled',
        )}
      >
        favorite
      </span>
    </button>
  );
}
