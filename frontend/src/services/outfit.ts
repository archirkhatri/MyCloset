import apiClient from './api';
import type { Outfit, OutfitCreate, OutfitUpdate } from '../types';

export const outfitService = {
  /** Fetch all outfits; optionally only favourites */
  getAll: async (favoritesOnly = false): Promise<Outfit[]> => {
    const res = await apiClient.get<Outfit[]>('/outfits', {
      params: favoritesOnly ? { favorites_only: true } : undefined,
    });
    return res.data;
  },

  /** Fetch a single outfit by id */
  getById: async (id: string): Promise<Outfit> => {
    const res = await apiClient.get<Outfit>(`/outfits/${id}`);
    return res.data;
  },

  /** Create a new outfit */
  create: async (payload: OutfitCreate): Promise<Outfit> => {
    const res = await apiClient.post<Outfit>('/outfits', payload);
    return res.data;
  },

  /** Full update (PUT) of an outfit */
  update: async (id: string, payload: OutfitUpdate): Promise<Outfit> => {
    const res = await apiClient.put<Outfit>(`/outfits/${id}`, payload);
    return res.data;
  },

  /** Duplicate an outfit */
  duplicate: async (id: string): Promise<Outfit> => {
    const res = await apiClient.post<Outfit>(`/outfits/${id}/duplicate`);
    return res.data;
  },

  /** Toggle favorite flag */
  toggleFavorite: async (id: string): Promise<Outfit> => {
    const res = await apiClient.patch<Outfit>(`/outfits/${id}/favorite`);
    return res.data;
  },

  /** Delete an outfit */
  remove: async (id: string): Promise<Outfit> => {
    const res = await apiClient.delete<Outfit>(`/outfits/${id}`);
    return res.data;
  },
};
