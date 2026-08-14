import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import clsx from 'clsx';
import { useClothingList } from '../hooks/useClothing';
import { useCreateOutfit } from '../hooks/useOutfits';
import PageHeader from '../components/ui/PageHeader';
import ImageWithFallback from '../components/ui/ImageWithFallback';
import Button from '../components/ui/Button';
import { ClothingCardSkeleton } from '../components/ui/Skeleton';
import { OCCASIONS } from '../utils/constants';
import type { Clothing, Occasion } from '../types';

// ── Types ────────────────────────────────────────────────────────────────────
interface StepConfig {
  id: string;
  label: string;
  icon: string;
  category: string;
  required: boolean;
}

const STEPS: StepConfig[] = [
  { id: 'topwear',     label: 'Topwear',     icon: 'dry_cleaning',  category: 'Topwear',     required: true  },
  { id: 'bottomwear',  label: 'Bottomwear',  icon: 'bottom_panel',  category: 'Bottomwear',  required: true  },
  { id: 'footwear',    label: 'Footwear',    icon: 'steps',         category: 'Footwear',    required: true  },
  { id: 'accessories', label: 'Accessories', icon: 'watch',         category: 'Accessories', required: false },
  { id: 'preview',     label: 'Preview',     icon: 'preview',       category: '',            required: false },
];

const metaSchema = z.object({
  name:     z.string().min(1, 'Outfit name is required').max(255),
  occasion: z.string().min(1, 'Occasion is required'),
  notes:    z.string().max(500).optional(),
  favorite: z.boolean(),
});
type MetaFormValues = z.infer<typeof metaSchema>;

// ── Sub-components ────────────────────────────────────────────────────────────
function StepIndicator({
  steps,
  currentStep,
  onStepClick,
}: {
  steps: StepConfig[];
  currentStep: number;
  onStepClick: (i: number) => void;
}) {
  return (
    <div className="flex items-center gap-0 mb-8 overflow-x-auto hide-scrollbar">
      {steps.map((step, i) => {
        const isCompleted = i < currentStep;
        const isActive    = i === currentStep;
        return (
          <div key={step.id} className="flex items-center flex-shrink-0">
            <button
              onClick={() => isCompleted && onStepClick(i)}
              disabled={!isCompleted}
              className={clsx(
                'flex flex-col items-center gap-1.5 px-3 py-2 rounded-xl transition-colors',
                isActive    && 'text-on-surface',
                isCompleted && 'text-primary cursor-pointer hover:bg-surface-container',
                !isActive && !isCompleted && 'text-on-surface-variant/50 cursor-default',
              )}
            >
              <div
                className={clsx(
                  'w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all',
                  isActive    && 'border-primary bg-primary text-on-primary',
                  isCompleted && 'border-primary bg-primary/10 text-primary',
                  !isActive && !isCompleted && 'border-outline-variant bg-surface-container text-on-surface-variant',
                )}
              >
                {isCompleted ? (
                  <span className="material-symbols-outlined text-[18px] icon-filled">check</span>
                ) : (
                  <span className="material-symbols-outlined text-[18px]">{step.icon}</span>
                )}
              </div>
              <span className="text-[11px] font-medium tracking-wide">{step.label}</span>
            </button>
            {i < steps.length - 1 && (
              <div
                className={clsx(
                  'h-0.5 w-6 flex-shrink-0 transition-colors',
                  i < currentStep ? 'bg-primary' : 'bg-outline-variant',
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function ClothingPickerItem({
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
          ? 'border-primary shadow-elevated scale-[1.02]'
          : 'border-outline-variant/30 hover:border-primary/50 hover:shadow-card',
      )}
    >
      <div className="aspect-fashion bg-surface-container-low">
        <ImageWithFallback
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
        />
      </div>
      {selected && (
        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[14px] text-on-primary icon-filled">check</span>
        </div>
      )}
      <div className="p-2.5">
        <p className="text-label-sm font-medium text-on-surface truncate">{item.name}</p>
        <p className="text-[11px] text-on-surface-variant truncate">{item.subcategory}</p>
      </div>
    </button>
  );
}

function PreviewItem({ item }: { item: Clothing }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-surface-container-low rounded-xl">
      <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container">
        <ImageWithFallback src={item.image} alt={item.name} className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-body-md font-medium text-on-surface truncate">{item.name}</p>
        <p className="text-label-sm text-on-surface-variant">{item.category} · {item.subcategory}</p>
      </div>
      <span className="material-symbols-outlined text-[16px] text-primary">check_circle</span>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function OutfitBuilderPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState<Record<string, Clothing | null>>({
    topwear:     null,
    bottomwear:  null,
    footwear:    null,
    accessories: null,
  });

  const createMutation = useCreateOutfit();

  // Fetch clothes for current step category
  const currentStepConfig = STEPS[currentStep];
  const { data: stepClothes, isLoading } = useClothingList(
    currentStepConfig.category
      ? { category: currentStepConfig.category as Clothing['category'], limit: 100 }
      : {},
  );

  const {
  register,
  handleSubmit,
  watch,
  setValue,
  formState: { errors },
} = useForm<MetaFormValues>({
  resolver: zodResolver(metaSchema),
  defaultValues: {
    favorite: false,
    name: '',
    occasion: '',
    notes: '',
  },
});

  const favValue = watch('favorite');

  // All selected items (non-null) for preview/submit
  const selectedItems = useMemo(
    () => Object.values(selections).filter(Boolean) as Clothing[],
    [selections],
  );

  const canProceed = useMemo(() => {
    const step = STEPS[currentStep];
    if (!step.category) return true; // preview step
    if (!step.required) return true;
    return !!selections[step.id];
  }, [currentStep, selections]);

  const handleToggle = (stepId: string, item: Clothing) => {
    setSelections((prev) => ({
      ...prev,
      [stepId]: prev[stepId]?.id === item.id ? null : item,
    }));
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) setCurrentStep((s) => s + 1);
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  const handleSave = async (meta: MetaFormValues) => {
    const itemIds = selectedItems.map((i) => i.id);
    if (itemIds.length === 0) return;
    await createMutation.mutateAsync({
      name:     meta.name,
      occasion: meta.occasion as Occasion,
      notes:    meta.notes || undefined,
      favorite: meta.favorite,
      item_ids: itemIds,
    });
    navigate('/outfits', { replace: true });
  };

  const isPreviewStep = currentStep === STEPS.length - 1;

  return (
    <div className="page-enter max-w-3xl mx-auto">
      <PageHeader title="Create Outfit" subtitle="Build a look from your closet" back />

      <StepIndicator
        steps={STEPS}
        currentStep={currentStep}
        onStepClick={setCurrentStep}
      />

      {/* ── Picker Step ── */}
      {!isPreviewStep && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-headline-md text-on-surface">
                Choose {currentStepConfig.label}
              </h2>
              <p className="text-label-sm text-on-surface-variant mt-0.5">
                {currentStepConfig.required ? 'Required' : 'Optional — skip if not needed'}
              </p>
            </div>
            {selections[currentStepConfig.id] && (
              <div className="flex items-center gap-1.5 text-primary text-label-sm font-medium">
                <span className="material-symbols-outlined text-[16px] icon-filled">check_circle</span>
                Selected
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <ClothingCardSkeleton key={i} />
              ))}
            </div>
          ) : !stepClothes?.length ? (
            <div className="bg-surface-container-low rounded-2xl p-8 text-center">
              <span className="material-symbols-outlined text-3xl text-on-surface-variant/40 mb-3 block">
                {currentStepConfig.icon}
              </span>
              <p className="text-body-md text-on-surface-variant">
                No {currentStepConfig.label.toLowerCase()} items in your closet.
              </p>
              <button
                onClick={() => navigate('/closet/add')}
                className="text-primary text-label-sm font-medium hover:underline mt-2 block mx-auto"
              >
                Add {currentStepConfig.label.toLowerCase()} →
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {stepClothes.map((item) => (
                <ClothingPickerItem
                  key={item.id}
                  item={item}
                  selected={selections[currentStepConfig.id]?.id === item.id}
                  onToggle={() => handleToggle(currentStepConfig.id, item)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Preview + Save Step ── */}
      {isPreviewStep && (
        <form onSubmit={handleSubmit(handleSave)} noValidate className="space-y-6">
          {/* Selected items preview */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 p-5 space-y-3">
            <h3 className="section-label">Your outfit</h3>
            {selectedItems.length === 0 ? (
              <p className="text-body-md text-on-surface-variant py-4 text-center">
                No items selected. Go back and choose at least one item.
              </p>
            ) : (
              selectedItems.map((item) => <PreviewItem key={item.id} item={item} />)
            )}
          </div>

          {/* Outfit metadata */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 p-5 space-y-4">
            <h3 className="section-label">Outfit details</h3>

            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1.5">
                Outfit name *
              </label>
              <input
                {...register('name')}
                placeholder="e.g. Summer Beach Look"
                className={clsx('form-input', errors.name && 'border-error')}
              />
              {errors.name && (
                <p className="text-label-sm text-error mt-1.5">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1.5">
                Occasion *
              </label>
              <select
                {...register('occasion')}
                className={clsx('form-input appearance-none', errors.occasion && 'border-error')}
              >
                <option value="">Select occasion</option>
                {OCCASIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
              {errors.occasion && (
                <p className="text-label-sm text-error mt-1.5">{errors.occasion.message}</p>
              )}
            </div>

            <div>
              <label className="block text-label-sm text-on-surface-variant mb-1.5">Notes</label>
              <textarea
                {...register('notes')}
                rows={2}
                placeholder="Any notes about this outfit…"
                className="form-input resize-none"
              />
            </div>

            {/* Favourite toggle */}
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <div
                role="checkbox"
                aria-checked={favValue}
                tabIndex={0}
                onKeyDown={(e) => e.key === ' ' && setValue('favorite', !favValue)}
                onClick={() => setValue('favorite', !favValue)}
                className={clsx(
                  'w-10 h-6 rounded-full transition-colors duration-200 relative flex-shrink-0',
                  favValue ? 'bg-primary' : 'bg-outline-variant',
                )}
              >
                <span
                  className={clsx(
                    'absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-200',
                    favValue ? 'left-5' : 'left-1',
                  )}
                />
              </div>
              <span className="text-body-md text-on-surface">Mark as favourite</span>
            </label>
          </div>
        </form>
      )}

      {/* ── Navigation ── */}
      <div className="flex items-center justify-between mt-8 pt-4 border-t border-outline-variant/30">
        <Button
          variant="ghost"
          icon="arrow_back"
          onClick={currentStep === 0 ? () => navigate(-1) : handleBack}
        >
          {currentStep === 0 ? 'Cancel' : 'Back'}
        </Button>

        {!isPreviewStep ? (
          <div className="flex items-center gap-3">
            {!STEPS[currentStep].required && (
              <Button variant="secondary" onClick={handleNext}>
                Skip
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={!canProceed}
              icon="arrow_forward"
            >
              {currentStep === STEPS.length - 2 ? 'Preview' : 'Next'}
            </Button>
          </div>
        ) : (
          <Button
            onClick={handleSubmit(handleSave)}
            loading={createMutation.isPending}
            disabled={selectedItems.length === 0}
            icon="save"
          >
            Save Outfit
          </Button>
        )}
      </div>
    </div>
  );
}
