import apiClient from './api';
import type {
  Clothing,
  ClothingCreate,
  ClothingUpdate,
  ClothingFilters,
} from '../types';

export const clothingService = {
  /** Fetch all clothing for the current user with optional filters */
  getAll: async (filters: ClothingFilters = {}): Promise<Clothing[]> => {
    const params: Record<string, unknown> = {};
    if (filters.category)   params.category   = filters.category;
    if (filters.subcategory) params.subcategory = filters.subcategory;
    if (filters.status)     params.status     = filters.status;
    if (filters.season)     params.season     = filters.season;
    if (filters.occasion)   params.occasion   = filters.occasion;
    if (filters.favorite !== undefined) params.favorite = filters.favorite;
    if (filters.color)      params.color      = filters.color;
    if (filters.search)     params.search     = filters.search;
    if (filters.sort_by)    params.sort_by    = filters.sort_by;
    if (filters.skip  !== undefined) params.skip  = filters.skip;
    if (filters.limit !== undefined) params.limit = filters.limit;

    const res = await apiClient.get<Clothing[]>('/clothes', { params });
    return res.data;
  },

  /** Fetch a single clothing item by id */
  getById: async (id: string): Promise<Clothing> => {
    const res = await apiClient.get<Clothing>(`/clothes/${id}`);
    return res.data;
  },

  /** Create a new clothing item */
  create: async (payload: ClothingCreate): Promise<Clothing> => {
    const res = await apiClient.post<Clothing>('/clothes', payload);
    return res.data;
  },

  /** Full update (PUT) of a clothing item */
  update: async (id: string, payload: ClothingUpdate): Promise<Clothing> => {
    const res = await apiClient.put<Clothing>(`/clothes/${id}`, payload);
    return res.data;
  },

  /** Patch only the status field */
  updateStatus: async (id: string, status: string): Promise<Clothing> => {
    const res = await apiClient.patch<Clothing>(`/clothes/${id}/status`, { status });
    return res.data;
  },

  /** Patch only the favorite field */
  updateFavorite: async (id: string, favorite: boolean): Promise<Clothing> => {
    const res = await apiClient.patch<Clothing>(`/clothes/${id}/favorite`, { favorite });
    return res.data;
  },

  /** Delete a clothing item */
  remove: async (id: string): Promise<Clothing> => {
    const res = await apiClient.delete<Clothing>(`/clothes/${id}`);
    return res.data;
  },
};
