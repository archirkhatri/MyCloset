import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import ClothingForm, { type ClothingFormValues } from '../components/clothing/ClothingForm';
import { useCreateClothing } from '../hooks/useClothing';
import type { ClothingCreate } from '../types';

export default function AddClothingPage() {
  const navigate = useNavigate();
  const createMutation = useCreateClothing();

  const handleSubmit = async (values: ClothingFormValues, imageUrl: string) => {
    const payload: ClothingCreate = {
      name:            values.name,
      image:           imageUrl,
      description:     values.description || undefined,
      category:        values.category as ClothingCreate['category'],
      subcategory:     values.subcategory,
      primary_color:   values.primary_color,
      secondary_color: values.secondary_color || undefined,
      pattern:         values.pattern || undefined,
      material:        values.material || undefined,
      brand:           values.brand || undefined,
      size:            values.size || undefined,
      fit:             values.fit || undefined,
      season:          values.season as ClothingCreate['season'],
      occasion:        values.occasion as ClothingCreate['occasion'],
      purchase_date:   values.purchase_date || undefined,
      favorite:        values.favorite,
      status:          values.status as ClothingCreate['status'],
    };

    const created = await createMutation.mutateAsync(payload);
    navigate(`/closet/${created.id}`, { replace: true });
  };

  return (
    <div className="page-enter max-w-2xl mx-auto">
      <PageHeader title="Add clothing item" back />
      <ClothingForm
        onSubmit={handleSubmit}
        submitLabel="Add to closet"
        loading={createMutation.isPending}
      />
    </div>
  );
}
