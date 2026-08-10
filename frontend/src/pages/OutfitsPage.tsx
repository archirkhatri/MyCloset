import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useOutfitList,
  useDeleteOutfit,
  useToggleOutfitFavorite,
  useDuplicateOutfit,
} from '../hooks/useOutfits';
import OutfitCard from '../components/outfit/OutfitCard';
import { OutfitCardSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import type { Outfit } from '../types';

export default function OutfitsPage() {
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<Outfit | null>(null);

  const { data: outfits, isLoading, isError } = useOutfitList();
  const deleteMutation    = useDeleteOutfit();
  const favMutation       = useToggleOutfitFavorite();
  const duplicateMutation = useDuplicateOutfit();

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="Outfits"
        subtitle={outfits?.length !== undefined ? `${outfits.length} outfit${outfits.length !== 1 ? 's' : ''}` : undefined}
        actions={
          <button
            onClick={() => navigate('/outfits/create')}
            className="btn-primary flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Create outfit
          </button>
        }
      />

      {isError ? (
        <div className="bg-error-container rounded-2xl p-5 text-on-error-container text-body-md">
          Failed to load outfits. Please try again.
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <OutfitCardSkeleton key={i} />)}
        </div>
      ) : !outfits?.length ? (
        <EmptyState
          icon="style"
          title="No outfits yet"
          description="Create your first outfit by combining items from your closet."
          action={{ label: 'Create outfit', onClick: () => navigate('/outfits/create') }}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {outfits.map((outfit) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              onFavoriteToggle={() => favMutation.mutate(outfit.id)}
              onDelete={setDeleteTarget}
              onDuplicate={() => duplicateMutation.mutate(outfit.id)}
              favoriteLoading={favMutation.isPending && favMutation.variables === outfit.id}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete outfit"
        message={`Delete "${deleteTarget?.name}"? The clothing items themselves will not be affected.`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
