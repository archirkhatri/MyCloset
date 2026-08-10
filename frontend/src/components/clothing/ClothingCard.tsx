import { useNavigate } from 'react-router-dom';
import type { Clothing } from '../../types';
import Badge from '../ui/Badge';
import FavoriteButton from '../ui/FavoriteButton';
import ImageWithFallback from '../ui/ImageWithFallback';

interface ClothingCardProps {
  item: Clothing;
  onFavoriteToggle?: (item: Clothing) => void;
  onDelete?: (item: Clothing) => void;
  favoriteLoading?: boolean;
}

export default function ClothingCard({
  item,
  onFavoriteToggle,
  onDelete,
  favoriteLoading = false,
}: ClothingCardProps) {
  const navigate = useNavigate();

  return (
    <div className="clothing-card group">
      {/* Image */}
      <div className="aspect-fashion relative overflow-hidden bg-surface-container-low">
        <ImageWithFallback
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />

        {/* Favorite button */}
        {onFavoriteToggle && (
          <div className="absolute top-2 right-2">
            <div className="bg-surface-container-lowest/80 backdrop-blur-sm rounded-full">
              <FavoriteButton
                favorite={item.favorite}
                onClick={(e) => {
                  e.stopPropagation();
                  onFavoriteToggle(item);
                }}
                loading={favoriteLoading}
              />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-body-md font-medium text-on-surface truncate">{item.name}</p>
        <p className="text-label-sm text-on-surface-variant mt-0.5">
          {item.category} · {item.subcategory}
        </p>

        <div className="flex items-center justify-between mt-3">
          <Badge label={item.status} variant="status" status={item.status} />
          <div className="flex items-center gap-1">
            {/* Color dot */}
            <span
              className="w-3 h-3 rounded-full border border-outline-variant/50 flex-shrink-0"
              style={{ backgroundColor: item.primary_color.toLowerCase() }}
              title={item.primary_color}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-outline-variant/30">
          <button
            onClick={() => navigate(`/closet/${item.id}`)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-label-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">visibility</span>
            View
          </button>
          <button
            onClick={() => navigate(`/closet/${item.id}/edit`)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-label-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">edit</span>
            Edit
          </button>
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item);
              }}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-label-sm text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">delete</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
