import { useNavigate, useParams } from 'react-router-dom';
import { useClothingItem, useUpdateClothing } from '../hooks/useClothing';
import PageHeader from '../components/ui/PageHeader';
import ClothingForm, { type ClothingFormValues } from '../components/clothing/ClothingForm';
import { ClothingCardSkeleton } from '../components/ui/Skeleton';
import type { ClothingUpdate } from '../types';

export default function EditClothingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: item, isLoading, isError } = useClothingItem(id);
  const updateMutation = useUpdateClothing();

  const handleSubmit = async (values: ClothingFormValues, imageUrl: string) => {
    if (!id) return;
    const payload: ClothingUpdate = {
      name:            values.name,
      image:           imageUrl,
      description:     values.description || undefined,
      category:        values.category as ClothingUpdate['category'],
      subcategory:     values.subcategory,
      primary_color:   values.primary_color,
      secondary_color: values.secondary_color || undefined,
      pattern:         values.pattern || undefined,
      material:        values.material || undefined,
      brand:           values.brand || undefined,
      size:            values.size || undefined,
      fit:             values.fit || undefined,
      season:          values.season as ClothingUpdate['season'],
      occasion:        values.occasion as ClothingUpdate['occasion'],
      purchase_date:   values.purchase_date || undefined,
      favorite:        values.favorite,
      status:          values.status as ClothingUpdate['status'],
    };
    await updateMutation.mutateAsync({ id, payload });
    navigate(`/closet/${id}`, { replace: true });
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="skeleton h-8 w-48 rounded-full" />
        <ClothingCardSkeleton />
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div className="max-w-2xl mx-auto">
        <PageHeader title="Edit clothing item" back />
        <div className="bg-error-container rounded-2xl p-5 text-on-error-container">
          Could not load item. It may have been deleted.
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter max-w-2xl mx-auto">
      <PageHeader title={`Edit — ${item.name}`} back />
      <ClothingForm
        defaultValues={{
          name:            item.name,
          description:     item.description ?? '',
          category:        item.category,
          subcategory:     item.subcategory,
          primary_color:   item.primary_color,
          secondary_color: item.secondary_color ?? '',
          pattern:         item.pattern ?? '',
          material:        item.material ?? '',
          brand:           item.brand ?? '',
          size:            item.size ?? '',
          fit:             item.fit ?? '',
          season:          item.season,
          occasion:        item.occasion,
          purchase_date:   item.purchase_date ?? '',
          favorite:        item.favorite,
          status:          item.status,
        }}
        existingImageUrl={item.image}
        onSubmit={handleSubmit}
        submitLabel="Save changes"
        loading={updateMutation.isPending}
      />
    </div>
  );
}
