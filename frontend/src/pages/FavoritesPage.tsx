import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClothingList, useToggleClothingFavorite, useDeleteClothing } from '../hooks/useClothing';
import { useOutfitList, useToggleOutfitFavorite, useDeleteOutfit, useDuplicateOutfit } from '../hooks/useOutfits';
import ClothingCard from '../components/clothing/ClothingCard';
import OutfitCard from '../components/outfit/OutfitCard';
import { ClothingCardSkeleton, OutfitCardSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import type { Clothing, Outfit } from '../types';

type Tab = 'clothes' | 'outfits';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('clothes');
  const [deleteClothingTarget, setDeleteClothingTarget] = useState<Clothing | null>(null);
  const [deleteOutfitTarget, setDeleteOutfitTarget] = useState<Outfit | null>(null);

  // Clothes
  const { data: favClothes, isLoading: clothesLoading } = useClothingList({ favorite: true, limit: 100 });
  const clothingFavMutation = useToggleClothingFavorite();
  const clothingDeleteMutation = useDeleteClothing();

  // Outfits
  const { data: favOutfits, isLoading: outfitsLoading } = useOutfitList(true);
  const outfitFavMutation = useToggleOutfitFavorite();
  const outfitDeleteMutation = useDeleteOutfit();
  const duplicateMutation = useDuplicateOutfit();

  const totalFavs = (favClothes?.length ?? 0) + (favOutfits?.length ?? 0);

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Favorites"
        subtitle={totalFavs > 0 ? `${totalFavs} item${totalFavs !== 1 ? 's' : ''}` : undefined}
      />

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface-container rounded-xl w-fit">
        {(['clothes', 'outfits'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`
              px-5 py-2 rounded-lg text-label-sm font-medium capitalize transition-all duration-200
              ${tab === t
                ? 'bg-surface-container-lowest text-on-surface shadow-soft'
                : 'text-on-surface-variant hover:text-on-surface'}
            `}
          >
            {t === 'clothes' ? 'Clothing' : 'Outfits'}
            {t === 'clothes' && favClothes?.length ? (
              <span className="ml-1.5 text-[10px] bg-primary text-on-primary rounded-full px-1.5 py-0.5">
                {favClothes.length}
              </span>
            ) : null}
            {t === 'outfits' && favOutfits?.length ? (
              <span className="ml-1.5 text-[10px] bg-primary text-on-primary rounded-full px-1.5 py-0.5">
                {favOutfits.length}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* ── Clothes tab ── */}
      {tab === 'clothes' && (
        <>
          {clothesLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <ClothingCardSkeleton key={i} />)}
            </div>
          ) : !favClothes?.length ? (
            <EmptyState
              icon="favorite"
              title="No favourite clothes yet"
              description="Tap the heart icon on any clothing item to add it here."
              action={{ label: 'Browse closet', onClick: () => navigate('/closet') }}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {favClothes.map((item) => (
                <ClothingCard
                  key={item.id}
                  item={item}
                  onFavoriteToggle={(c) => clothingFavMutation.mutate({ id: c.id, favorite: !c.favorite })}
                  onDelete={setDeleteClothingTarget}
                  favoriteLoading={
                    clothingFavMutation.isPending && clothingFavMutation.variables?.id === item.id
                  }
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* ── Outfits tab ── */}
      {tab === 'outfits' && (
        <>
          {outfitsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <OutfitCardSkeleton key={i} />)}
            </div>
          ) : !favOutfits?.length ? (
            <EmptyState
              icon="style"
              title="No favourite outfits yet"
              description="Tap the heart icon on any outfit to add it here."
              action={{ label: 'Browse outfits', onClick: () => navigate('/outfits') }}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {favOutfits.map((outfit) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  onFavoriteToggle={() => outfitFavMutation.mutate(outfit.id)}
                  onDelete={setDeleteOutfitTarget}
                  onDuplicate={() => duplicateMutation.mutate(outfit.id)}
                  favoriteLoading={
                    outfitFavMutation.isPending && outfitFavMutation.variables === outfit.id
                  }
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Delete dialogs */}
      <ConfirmDialog
        open={!!deleteClothingTarget}
        onClose={() => setDeleteClothingTarget(null)}
        onConfirm={async () => {
          if (!deleteClothingTarget) return;
          await clothingDeleteMutation.mutateAsync(deleteClothingTarget.id);
          setDeleteClothingTarget(null);
        }}
        title="Delete clothing item"
        message={`Delete "${deleteClothingTarget?.name}"? This cannot be undone.`}
        loading={clothingDeleteMutation.isPending}
      />
      <ConfirmDialog
        open={!!deleteOutfitTarget}
        onClose={() => setDeleteOutfitTarget(null)}
        onConfirm={async () => {
          if (!deleteOutfitTarget) return;
          await outfitDeleteMutation.mutateAsync(deleteOutfitTarget.id);
          setDeleteOutfitTarget(null);
        }}
        title="Delete outfit"
        message={`Delete "${deleteOutfitTarget?.name}"?`}
        loading={outfitDeleteMutation.isPending}
      />
    </div>
  );
}
