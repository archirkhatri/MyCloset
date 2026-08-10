import { useNavigate } from 'react-router-dom';
import type { Outfit } from '../../types';
import Badge from '../ui/Badge';
import FavoriteButton from '../ui/FavoriteButton';
import ImageWithFallback from '../ui/ImageWithFallback';

interface OutfitCardProps {
  outfit: Outfit;
  onFavoriteToggle?: (outfit: Outfit) => void;
  onDelete?: (outfit: Outfit) => void;
  onDuplicate?: (outfit: Outfit) => void;
  favoriteLoading?: boolean;
}

export default function OutfitCard({
  outfit,
  onFavoriteToggle,
  onDelete,
  onDuplicate,
  favoriteLoading = false,
}: OutfitCardProps) {
  const navigate = useNavigate();

  // Show a 2×2 preview grid of up to 4 item images
  const previewItems = outfit.items.slice(0, 4);
  const hasImages = previewItems.length > 0;

  return (
    <div className="clothing-card group cursor-pointer" onClick={() => navigate(`/outfits/${outfit.id}/edit`)}>
      {/* Preview */}
      <div className="aspect-outfit relative bg-surface-container-low overflow-hidden">
        {hasImages ? (
          previewItems.length === 1 ? (
            <ImageWithFallback
              src={previewItems[0].image}
              alt={previewItems[0].name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="grid grid-cols-2 w-full h-full">
              {previewItems.map((item, i) => (
                <div key={item.id} className="relative overflow-hidden bg-surface-container">
                  <ImageWithFallback
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  {/* Show count overlay on last cell if more than 4 items */}
                  {i === 3 && outfit.items.length > 4 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white font-medium text-sm">
                        +{outfit.items.length - 4}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant/30">
              style
            </span>
          </div>
        )}

        {/* Favorite */}
        {onFavoriteToggle && (
          <div className="absolute top-2 right-2">
            <div className="bg-surface-container-lowest/80 backdrop-blur-sm rounded-full">
              <FavoriteButton
                favorite={outfit.favorite}
                onClick={(e) => {
                  e.stopPropagation();
                  onFavoriteToggle(outfit);
                }}
                loading={favoriteLoading}
              />
            </div>
          </div>
        )}

        {/* Item count badge */}
        <div className="absolute bottom-2 left-2">
          <span className="bg-black/50 text-white text-[11px] px-2 py-0.5 rounded-full backdrop-blur-sm">
            {outfit.items.length} items
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-body-md font-medium text-on-surface truncate">{outfit.name}</p>
        <div className="flex items-center justify-between mt-1">
          <Badge label={outfit.occasion} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-outline-variant/30" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => navigate(`/outfits/${outfit.id}/edit`)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-label-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">edit</span>
            Edit
          </button>
          {onDuplicate && (
            <button
              onClick={() => onDuplicate(outfit)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-label-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">content_copy</span>
              Copy
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(outfit)}
              className="flex items-center justify-center py-2 px-2.5 rounded-lg text-label-sm text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">delete</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
