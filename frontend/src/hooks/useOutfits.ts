import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { outfitService } from '../services/outfit';
import type { OutfitCreate, OutfitUpdate } from '../types';

export const OUTFIT_KEYS = {
  all:        ['outfits'] as const,
  lists:      () => [...OUTFIT_KEYS.all, 'list'] as const,
  list:       (favOnly: boolean) => [...OUTFIT_KEYS.lists(), { favOnly }] as const,
  details:    () => [...OUTFIT_KEYS.all, 'detail'] as const,
  detail:     (id: string) => [...OUTFIT_KEYS.details(), id] as const,
};

/** Fetch all outfits, optionally favorites only */
export function useOutfitList(favoritesOnly = false) {
  return useQuery({
    queryKey: OUTFIT_KEYS.list(favoritesOnly),
    queryFn:  () => outfitService.getAll(favoritesOnly),
  });
}

/** Fetch single outfit */
export function useOutfitItem(id: string | undefined) {
  return useQuery({
    queryKey: OUTFIT_KEYS.detail(id!),
    queryFn:  () => outfitService.getById(id!),
    enabled:  !!id,
  });
}

/** Create */
export function useCreateOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: OutfitCreate) => outfitService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: OUTFIT_KEYS.lists() });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Outfit saved');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to save outfit'),
  });
}

/** Update */
export function useUpdateOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: OutfitUpdate }) =>
      outfitService.update(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: OUTFIT_KEYS.lists() });
      qc.setQueryData(OUTFIT_KEYS.detail(data.id), data);
      toast.success('Outfit updated');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to update outfit'),
  });
}

/** Duplicate */
export function useDuplicateOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => outfitService.duplicate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: OUTFIT_KEYS.lists() });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Outfit duplicated');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to duplicate outfit'),
  });
}

/** Toggle favorite */
export function useToggleOutfitFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => outfitService.toggleFavorite(id),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: OUTFIT_KEYS.lists() });
      qc.setQueryData(OUTFIT_KEYS.detail(data.id), data);
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(data.favorite ? 'Added to favorites' : 'Removed from favorites');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to update favorite'),
  });
}

/** Delete */
export function useDeleteOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => outfitService.remove(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: OUTFIT_KEYS.lists() });
      qc.removeQueries({ queryKey: OUTFIT_KEYS.detail(id) });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Outfit deleted');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to delete outfit'),
  });
}
