import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useClothingItem,
  useDeleteClothing,
  useUpdateClothingStatus,
  useToggleClothingFavorite,
} from '../hooks/useClothing';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import FavoriteButton from '../components/ui/FavoriteButton';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ImageWithFallback from '../components/ui/ImageWithFallback';
import { Skeleton } from '../components/ui/Skeleton';
import { formatDate } from '../utils/format';
import { STATUSES } from '../utils/constants';
import type { Status } from '../types';

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-label-sm text-on-surface-variant uppercase tracking-wider">{label}</span>
      <span className="text-body-md text-on-surface">{value}</span>
    </div>
  );
}

export default function ClothingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data: item, isLoading, isError } = useClothingItem(id);
  const deleteMutation = useDeleteClothing();
  const statusMutation = useUpdateClothingStatus();
  const favMutation = useToggleClothingFavorite();

  const handleDelete = async () => {
    if (!id) return;
    await deleteMutation.mutateAsync(id);
    navigate('/closet', { replace: true });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!id) return;
    statusMutation.mutate({ id, status: e.target.value });
  };

  const handleFavoriteToggle = () => {
    if (!item) return;
    favMutation.mutate({ id: item.id, favorite: !item.favorite });
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="page-enter max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48 rounded-full" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="aspect-fashion rounded-2xl" />
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Item not found" back />
        <div className="bg-error-container rounded-2xl p-5 text-on-error-container">
          This item could not be found or may have been deleted.
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter max-w-4xl mx-auto">
      <PageHeader
        title={item.name}
        back
        actions={
          <div className="flex items-center gap-2">
            <FavoriteButton
              favorite={item.favorite}
              onClick={handleFavoriteToggle}
              loading={favMutation.isPending}
            />
            <Button
              variant="secondary"
              size="sm"
              icon="edit"
              onClick={() => navigate(`/closet/${id}/edit`)}
            >
              Edit
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon="delete"
              onClick={() => setShowDeleteDialog(true)}
            >
              Delete
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image */}
        <div className="aspect-fashion rounded-2xl overflow-hidden bg-surface-container-low soft-shadow">
          <ImageWithFallback
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Details */}
        <div className="space-y-6">
          {/* Status + favorite row */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-label-sm text-on-surface-variant uppercase tracking-wider">Status</span>
              <div className="flex items-center gap-2">
                <FavoriteButton
                  favorite={item.favorite}
                  onClick={handleFavoriteToggle}
                  loading={favMutation.isPending}
                />
                <Badge label={item.status} variant="status" status={item.status} />
              </div>
            </div>

            {/* Status quick-change */}
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1.5">
                Change status
              </label>
              <div className="relative">
                <select
                  value={item.status}
                  onChange={handleStatusChange}
                  disabled={statusMutation.isPending}
                  className="form-input appearance-none pr-9 cursor-pointer"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant pointer-events-none">
                  {statusMutation.isPending ? 'progress_activity' : 'expand_more'}
                </span>
              </div>
            </div>
          </div>

          {/* Basic info */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 p-5">
            <h3 className="section-label mb-4">Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Category" value={item.category} />
              <DetailRow label="Subcategory" value={item.subcategory} />
              <DetailRow label="Season" value={item.season} />
              <DetailRow label="Occasion" value={item.occasion} />
              <DetailRow label="Primary Colour" value={item.primary_color} />
              <DetailRow label="Secondary Colour" value={item.secondary_color} />
              <DetailRow label="Pattern" value={item.pattern} />
              <DetailRow label="Material" value={item.material} />
              <DetailRow label="Brand" value={item.brand} />
              <DetailRow label="Size" value={item.size} />
              <DetailRow label="Fit" value={item.fit} />
              <DetailRow label="Purchased" value={formatDate(item.purchase_date)} />
            </div>
            {item.description && (
              <div className="mt-4 pt-4 border-t border-outline-variant/30">
                <DetailRow label="Description" value={item.description} />
              </div>
            )}
          </div>

          {/* Timestamps */}
          <div className="flex items-center justify-between text-label-sm text-on-surface-variant px-1">
            <span>Added {formatDate(item.created_at)}</span>
            <span>Updated {formatDate(item.updated_at)}</span>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete clothing item"
        message={`Are you sure you want to delete "${item.name}"? This action cannot be undone.`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
