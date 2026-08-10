import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { clothingService } from '../services/clothing';
import type { ClothingFilters, ClothingCreate, ClothingUpdate } from '../types';

export const CLOTHING_KEYS = {
  all:     ['clothing'] as const,
  lists:   () => [...CLOTHING_KEYS.all, 'list'] as const,
  list:    (filters: ClothingFilters) => [...CLOTHING_KEYS.lists(), filters] as const,
  details: () => [...CLOTHING_KEYS.all, 'detail'] as const,
  detail:  (id: string) => [...CLOTHING_KEYS.details(), id] as const,
};

/** Fetch list with filters */
export function useClothingList(filters: ClothingFilters = {}) {
  return useQuery({
    queryKey: CLOTHING_KEYS.list(filters),
    queryFn:  () => clothingService.getAll(filters),
  });
}

/** Fetch single item */
export function useClothingItem(id: string | undefined) {
  return useQuery({
    queryKey: CLOTHING_KEYS.detail(id!),
    queryFn:  () => clothingService.getById(id!),
    enabled:  !!id,
  });
}

/** Create */
export function useCreateClothing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ClothingCreate) => clothingService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CLOTHING_KEYS.lists() });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Item added to your closet');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to add item'),
  });
}

/** Update */
export function useUpdateClothing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ClothingUpdate }) =>
      clothingService.update(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: CLOTHING_KEYS.lists() });
      qc.setQueryData(CLOTHING_KEYS.detail(data.id), data);
      toast.success('Item updated');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to update item'),
  });
}

/** Patch status */
export function useUpdateClothingStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      clothingService.updateStatus(id, status),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: CLOTHING_KEYS.lists() });
      qc.setQueryData(CLOTHING_KEYS.detail(data.id), data);
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(`Status updated to "${data.status}"`);
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to update status'),
  });
}

/** Toggle favorite */
export function useToggleClothingFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, favorite }: { id: string; favorite: boolean }) =>
      clothingService.updateFavorite(id, favorite),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: CLOTHING_KEYS.lists() });
      qc.setQueryData(CLOTHING_KEYS.detail(data.id), data);
      toast.success(data.favorite ? 'Added to favorites' : 'Removed from favorites');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to update favorite'),
  });
}

/** Delete */
export function useDeleteClothing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => clothingService.remove(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: CLOTHING_KEYS.lists() });
      qc.removeQueries({ queryKey: CLOTHING_KEYS.detail(id) });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Item deleted');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to delete item'),
  });
}
