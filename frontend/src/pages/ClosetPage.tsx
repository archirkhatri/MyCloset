import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClothingList, useDeleteClothing, useToggleClothingFavorite } from '../hooks/useClothing';
import ClothingCard from '../components/clothing/ClothingCard';
import ClothingFiltersBar from '../components/clothing/ClothingFilters';
import { ClothingCardSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import type { Clothing, ClothingFilters } from '../types';

const DEFAULT_FILTERS: ClothingFilters = {
  sort_by: 'newest',
  limit: 100,
  skip: 0,
};

export default function ClosetPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<ClothingFilters>(DEFAULT_FILTERS);
  const [deleteTarget, setDeleteTarget] = useState<Clothing | null>(null);

  const { data: clothes, isLoading, isError } = useClothingList(filters);
  const deleteMutation = useDeleteClothing();
  const favMutation = useToggleClothingFavorite();

  const handleFavoriteToggle = useCallback(
    (item: Clothing) => {
      favMutation.mutate({ id: item.id, favorite: !item.favorite });
    },
    [favMutation],
  );

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        title="My Closet"
        subtitle={
          clothes?.length !== undefined
            ? `${clothes.length} item${clothes.length !== 1 ? 's' : ''}`
            : undefined
        }
        actions={
          <button
            onClick={() => navigate('/closet/add')}
            className="btn-primary flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Add item
          </button>
        }
      />

      {/* Filters */}
      <ClothingFiltersBar filters={filters} onChange={setFilters} />

      {/* Grid */}
      {isError ? (
        <div className="bg-error-container rounded-2xl p-5 text-on-error-container text-body-md">
          Failed to load your closet. Please check your connection and try again.
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <ClothingCardSkeleton key={i} />
          ))}
        </div>
      ) : !clothes?.length ? (
        <EmptyState
          icon="checkroom"
          title="Your closet is empty"
          description={
            filters.search || filters.category || filters.status
              ? 'No items match your current filters. Try adjusting or clearing them.'
              : 'Start building your wardrobe by adding your first clothing item.'
          }
          action={
            !filters.search && !filters.category && !filters.status
              ? { label: 'Add first item', onClick: () => navigate('/closet/add') }
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {clothes.map((item) => (
            <ClothingCard
              key={item.id}
              item={item}
              onFavoriteToggle={handleFavoriteToggle}
              onDelete={setDeleteTarget}
              favoriteLoading={
                favMutation.isPending && favMutation.variables?.id === item.id
              }
            />
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete clothing item"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
