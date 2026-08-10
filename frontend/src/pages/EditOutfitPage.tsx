import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import clsx from 'clsx';
import { useOutfitItem, useUpdateOutfit } from '../hooks/useOutfits';
import { useClothingList } from '../hooks/useClothing';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import ImageWithFallback from '../components/ui/ImageWithFallback';
import { Skeleton } from '../components/ui/Skeleton';
import { OCCASIONS } from '../utils/constants';
import type { Clothing, Occasion, OutfitUpdate } from '../types';

const schema = z.object({
  name:     z.string().min(1, 'Name is required').max(255),
  occasion: z.string().min(1, 'Occasion is required'),
  notes:    z.string().max(500).optional(),
  favorite: z.boolean().default(false),
});
type FormValues = z.infer<typeof schema>;

function ItemPicker({
  item,
  selected,
  onToggle,
}: {
  item: Clothing;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={clsx(
        'relative rounded-xl overflow-hidden border-2 transition-all duration-200 text-left',
        selected
          ? 'border-primary shadow-elevated'
          : 'border-outline-variant/30 hover:border-primary/50',
      )}
    >
      <div className="aspect-fashion bg-surface-container-low">
        <ImageWithFallback src={item.image} alt={item.name} className="w-full h-full object-cover" />
      </div>
      {selected && (
        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[12px] text-on-primary icon-filled">check</span>
        </div>
      )}
      <div className="p-2">
        <p className="text-[11px] font-medium text-on-surface truncate">{item.name}</p>
        <p className="text-[10px] text-on-surface-variant">{item.subcategory}</p>
      </div>
    </button>
  );
}

export default function EditOutfitPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: outfit, isLoading: outfitLoading } = useOutfitItem(id);
  const { data: allClothes, isLoading: clothesLoading } = useClothingList({ limit: 100 });
  const updateMutation = useUpdateOutfit();

  const [selectedIds, setSelectedIds] = useState<Set<string> | null>(null);

  // Initialise selectedIds from outfit data once loaded
  const resolvedIds = useMemo(() => {
    if (selectedIds !== null) return selectedIds;
    if (!outfit) return new Set<string>();
    return new Set(outfit.items.map((i) => i.id));
  }, [selectedIds, outfit]);

  const toggle = (id: string) => {
    const next = new Set(resolvedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: outfit
      ? {
          name:     outfit.name,
          occasion: outfit.occasion,
          notes:    outfit.notes ?? '',
          favorite: outfit.favorite,
        }
      : undefined,
  });

  const favValue = watch('favorite');

  const onSubmit = async (values: FormValues) => {
    if (!id) return;
    const payload: OutfitUpdate = {
      name:     values.name,
      occasion: values.occasion as Occasion,
      notes:    values.notes || undefined,
      favorite: values.favorite,
      item_ids: Array.from(resolvedIds),
    };
    await updateMutation.mutateAsync({ id, payload });
    navigate('/outfits', { replace: true });
  };

  if (outfitLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48 rounded-full" />
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-fashion rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!outfit) {
    return (
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Outfit not found" back />
        <div className="bg-error-container rounded-2xl p-5 text-on-error-container">
          This outfit could not be found.
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter max-w-4xl mx-auto">
      <PageHeader title={`Edit — ${outfit.name}`} back />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {/* ── Metadata ── */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 p-5 space-y-4">
          <h3 className="section-label">Outfit details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1.5">Name *</label>
              <input
                {...register('name')}
                className={clsx('form-input', errors.name && 'border-error')}
              />
              {errors.name && <p className="text-label-sm text-error mt-1.5">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1.5">Occasion *</label>
              <select
                {...register('occasion')}
                className={clsx('form-input appearance-none', errors.occasion && 'border-error')}
              >
                <option value="">Select occasion</option>
                {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              {errors.occasion && <p className="text-label-sm text-error mt-1.5">{errors.occasion.message}</p>}
            </div>
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">Notes</label>
            <textarea {...register('notes')} rows={2} className="form-input resize-none" />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              role="checkbox"
              aria-checked={favValue}
              tabIndex={0}
              onKeyDown={(e) => e.key === ' ' && setValue('favorite', !favValue)}
              onClick={() => setValue('favorite', !favValue)}
              className={clsx('w-10 h-6 rounded-full relative flex-shrink-0 transition-colors', favValue ? 'bg-primary' : 'bg-outline-variant')}
            >
              <span className={clsx('absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all', favValue ? 'left-5' : 'left-1')} />
            </div>
            <span className="text-body-md text-on-surface">Mark as favourite</span>
          </label>
        </div>

        {/* ── Item picker ── */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-label">Items</h3>
            <span className="text-label-sm text-on-surface-variant">{resolvedIds.size} selected</span>
          </div>
          {clothesLoading ? (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="aspect-fashion rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 max-h-[480px] overflow-y-auto">
              {allClothes?.map((item) => (
                <ItemPicker
                  key={item.id}
                  item={item}
                  selected={resolvedIds.has(item.id)}
                  onToggle={() => toggle(item.id)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="ghost" type="button" onClick={() => navigate(-1)}>Cancel</Button>
          <Button
            type="submit"
            loading={updateMutation.isPending}
            disabled={resolvedIds.size === 0}
            icon="save"
          >
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
}
