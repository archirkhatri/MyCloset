import { useEffect, useState, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import clsx from 'clsx';
import type { Clothing, ClothingCreate } from '../../types';
import {
  CATEGORIES,
  SUBCATEGORIES,
  STATUSES,
  SEASONS,
  OCCASIONS,
  FIT_OPTIONS,
  SIZE_OPTIONS,
  PATTERN_OPTIONS,
  MATERIAL_OPTIONS,
  COLOR_OPTIONS,
} from '../../utils/constants';
import { useImageUpload } from '../../hooks/useImageUpload';
import Button from '../ui/Button';
import Select from '../ui/Select';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import ImageWithFallback from '../ui/ImageWithFallback';

// ── Zod schema ─────────────────────────────────────────────────────────────
const schema = z.object({
  name:            z.string().min(1, 'Name is required').max(255),
  description:     z.string().max(500).optional(),
  category:        z.string().min(1, 'Category is required'),
  subcategory:     z.string().min(1, 'Subcategory is required'),
  primary_color:   z.string().min(1, 'Primary colour is required'),
  secondary_color: z.string().optional(),
  pattern:         z.string().optional(),
  material:        z.string().optional(),
  brand:           z.string().max(100).optional(),
  size:            z.string().optional(),
  fit:             z.string().optional(),
  season:          z.string().min(1, 'Season is required'),
  occasion:        z.string().min(1, 'Occasion is required'),
  purchase_date:   z.string().optional(),
  favorite:        z.boolean().default(false),
  status:          z.string().default('Available'),
});

export type ClothingFormValues = z.infer<typeof schema>;

interface ClothingFormProps {
  defaultValues?: Partial<ClothingFormValues>;
  existingImageUrl?: string;
  onSubmit: (values: ClothingFormValues, imageUrl: string) => Promise<void>;
  submitLabel?: string;
  loading?: boolean;
}

// ── Section wrapper ─────────────────────────────────────────────────────────
function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 p-6 space-y-5">
      <h2 className="font-display text-headline-md text-on-surface border-b border-outline-variant/30 pb-3">
        {title}
      </h2>
      {children}
    </div>
  );
}

function FormRow({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>;
}

export default function ClothingForm({
  defaultValues,
  existingImageUrl,
  onSubmit,
  submitLabel = 'Save item',
  loading = false,
}: ClothingFormProps) {
  const { upload, uploading, progress, error: uploadError, reset: resetUpload } = useImageUpload();
  const [previewUrl, setPreviewUrl] = useState<string>(existingImageUrl ?? '');
  const [imageUrl, setImageUrl] = useState<string>(existingImageUrl ?? '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<ClothingFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: 'Available',
      favorite: false,
      ...defaultValues,
    },
  });

  const selectedCategory = watch('category');

  // Reset subcategory when category changes (except on initial mount)
  const prevCategory = useRef(defaultValues?.category);
  useEffect(() => {
    if (prevCategory.current && prevCategory.current !== selectedCategory) {
      setValue('subcategory', '');
    }
    prevCategory.current = selectedCategory;
  }, [selectedCategory, setValue]);

  const subcategoryOptions = selectedCategory
    ? (SUBCATEGORIES[selectedCategory] ?? []).map((s) => ({ value: s, label: s }))
    : [];

  // ── Image handling ──────────────────────────────────────────────────────
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show local preview immediately
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    const url = await upload(file);
    if (url) {
      setImageUrl(url);
    } else {
      // Revert preview on failure
      setPreviewUrl(existingImageUrl ?? '');
    }

    // Cleanup object URL
    URL.revokeObjectURL(objectUrl);
  };

  const handleDropZoneClick = () => {
    resetUpload();
    fileInputRef.current?.click();
  };

  // ── Form submit ─────────────────────────────────────────────────────────
  const handleFormSubmit = async (values: ClothingFormValues) => {
    const finalImageUrl = imageUrl || existingImageUrl || '';
    if (!finalImageUrl) return;
    await onSubmit(values, finalImageUrl);
  };

  const isSubmitDisabled = loading || uploading || (!imageUrl && !existingImageUrl);

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-6">
      {/* ── Image Upload ── */}
      <FormSection title="Photo">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Preview */}
          <div className="w-full sm:w-48 aspect-fashion rounded-xl overflow-hidden flex-shrink-0 bg-surface-container-low">
            {previewUrl ? (
              <ImageWithFallback
                src={previewUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-on-surface-variant/50">
                <span className="material-symbols-outlined text-4xl">image</span>
                <span className="text-label-sm">No image</span>
              </div>
            )}
          </div>

          {/* Drop zone */}
          <div className="flex-1 space-y-3">
            <div
              role="button"
              tabIndex={0}
              onClick={handleDropZoneClick}
              onKeyDown={(e) => e.key === 'Enter' && handleDropZoneClick()}
              className={clsx(
                'upload-area h-32',
                uploading && 'pointer-events-none opacity-60',
              )}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-2 w-full px-6">
                  <span className="material-symbols-outlined animate-spin text-2xl text-primary">
                    progress_activity
                  </span>
                  <div className="w-full bg-outline-variant rounded-full h-1.5">
                    <div
                      className="bg-primary h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-label-sm text-on-surface-variant">Uploading…</span>
                </div>
              ) : (
                <>
                  <span className="material-symbols-outlined text-2xl text-on-surface-variant">
                    upload
                  </span>
                  <p className="text-body-md text-on-surface-variant text-center px-4">
                    Click to upload a photo
                  </p>
                  <p className="text-label-sm text-on-surface-variant/60">
                    JPG, PNG, WebP · Max 5 MB
                  </p>
                </>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFileChange}
            />

            {uploadError && (
              <p className="text-label-sm text-error">{uploadError}</p>
            )}
            {!imageUrl && !existingImageUrl && !uploading && (
              <p className="text-label-sm text-error">An image is required</p>
            )}
          </div>
        </div>
      </FormSection>

      {/* ── Basic Details ── */}
      <FormSection title="Basic Details">
        <Input
          label="Name *"
          placeholder="e.g. Blue Linen Shirt"
          error={errors.name?.message}
          {...register('name')}
        />
        <Textarea
          label="Description"
          placeholder="Optional notes about this item…"
          {...register('description')}
        />
        <FormRow>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">
              Category *
            </label>
            <select
              {...register('category')}
              className={clsx('form-input appearance-none', errors.category && 'border-error')}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-label-sm text-error mt-1.5">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">
              Subcategory *
            </label>
            <select
              {...register('subcategory')}
              disabled={!selectedCategory}
              className={clsx(
                'form-input appearance-none',
                errors.subcategory && 'border-error',
                !selectedCategory && 'opacity-50 cursor-not-allowed',
              )}
            >
              <option value="">
                {selectedCategory ? 'Select subcategory' : 'Select category first'}
              </option>
              {subcategoryOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {errors.subcategory && (
              <p className="text-label-sm text-error mt-1.5">{errors.subcategory.message}</p>
            )}
          </div>
        </FormRow>
      </FormSection>

      {/* ── Colour & Pattern ── */}
      <FormSection title="Colour & Style">
        <FormRow>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">
              Primary Colour *
            </label>
            <select
              {...register('primary_color')}
              className={clsx('form-input appearance-none', errors.primary_color && 'border-error')}
            >
              <option value="">Select colour</option>
              {COLOR_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.primary_color && (
              <p className="text-label-sm text-error mt-1.5">{errors.primary_color.message}</p>
            )}
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">
              Secondary Colour
            </label>
            <select
              {...register('secondary_color')}
              className="form-input appearance-none"
            >
              <option value="">None</option>
              {COLOR_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </FormRow>
        <FormRow>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">Pattern</label>
            <select {...register('pattern')} className="form-input appearance-none">
              <option value="">Select pattern</option>
              {PATTERN_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">Material</label>
            <select {...register('material')} className="form-input appearance-none">
              <option value="">Select material</option>
              {MATERIAL_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </FormRow>
      </FormSection>

      {/* ── Fit & Size ── */}
      <FormSection title="Fit & Size">
        <FormRow>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">Size</label>
            <select {...register('size')} className="form-input appearance-none">
              <option value="">Select size</option>
              {SIZE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">Fit</label>
            <select {...register('fit')} className="form-input appearance-none">
              <option value="">Select fit</option>
              {FIT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </FormRow>
        <Input
          label="Brand"
          placeholder="e.g. Zara, H&M, Nike"
          {...register('brand')}
        />
      </FormSection>

      {/* ── Season & Occasion ── */}
      <FormSection title="When to Wear">
        <FormRow>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">Season *</label>
            <select
              {...register('season')}
              className={clsx('form-input appearance-none', errors.season && 'border-error')}
            >
              <option value="">Select season</option>
              {SEASONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {errors.season && (
              <p className="text-label-sm text-error mt-1.5">{errors.season.message}</p>
            )}
          </div>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">Occasion *</label>
            <select
              {...register('occasion')}
              className={clsx('form-input appearance-none', errors.occasion && 'border-error')}
            >
              <option value="">Select occasion</option>
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            {errors.occasion && (
              <p className="text-label-sm text-error mt-1.5">{errors.occasion.message}</p>
            )}
          </div>
        </FormRow>
      </FormSection>

      {/* ── Status & Meta ── */}
      <FormSection title="Status & Details">
        <FormRow>
          <div>
            <label className="block text-label-sm text-on-surface-variant mb-1.5">Status</label>
            <select {...register('status')} className="form-input appearance-none">
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Purchase Date"
            type="date"
            {...register('purchase_date')}
          />
        </FormRow>

        {/* Favourite toggle */}
        <Controller
          name="favorite"
          control={control}
          render={({ field }) => (
            <label className="flex items-center gap-3 cursor-pointer select-none group">
              <div
                role="checkbox"
                aria-checked={field.value}
                tabIndex={0}
                onKeyDown={(e) => e.key === ' ' && field.onChange(!field.value)}
                onClick={() => field.onChange(!field.value)}
                className={clsx(
                  'w-10 h-6 rounded-full transition-colors duration-200 relative flex-shrink-0',
                  field.value ? 'bg-primary' : 'bg-outline-variant',
                )}
              >
                <span
                  className={clsx(
                    'absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-200',
                    field.value ? 'left-5' : 'left-1',
                  )}
                />
              </div>
              <div>
                <p className="text-body-md text-on-surface">Mark as favourite</p>
                <p className="text-label-sm text-on-surface-variant">
                  Favourites appear in your Favorites section
                </p>
              </div>
            </label>
          )}
        />
      </FormSection>

      {/* ── Submit ── */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="submit"
          loading={loading || uploading}
          disabled={isSubmitDisabled}
          icon={loading || uploading ? undefined : 'save'}
        >
          {uploading ? 'Uploading image…' : loading ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
