// Clothing enums
export type Category =
  | 'Topwear' | 'Bottomwear' | 'Footwear' | 'Outerwear'
  | 'Accessories' | 'Ethnic' | 'Sportswear' | 'Sleepwear' | 'Formal';

export type Season = 'Summer' | 'Winter' | 'Monsoon' | 'Spring' | 'Autumn' | 'All Season';

export type Occasion =
  | 'Casual' | 'Formal' | 'Office' | 'Party' | 'Wedding'
  | 'Gym' | 'Travel' | 'College' | 'Festival';

export type Status = 'Available' | 'In Laundry' | 'Unavailable' | 'Donated' | 'Archived';

export type SortOption = 'newest' | 'oldest' | 'alphabetical' | 'recently_updated';

export interface Clothing {
  id: string;
  user_id: string;
  image: string;
  name: string;
  description?: string;
  category: Category;
  subcategory: string;
  primary_color: string;
  secondary_color?: string;
  pattern?: string;
  material?: string;
  brand?: string;
  size?: string;
  fit?: string;
  season: Season;
  occasion: Occasion;
  purchase_date?: string;
  favorite: boolean;
  status: Status;
  created_at: string;
  updated_at: string;
  // AI reserved fields (not implemented)
  ai_tags?: Record<string, unknown>;
  ai_embedding?: number[];
  ai_confidence?: number;
  ai_metadata?: Record<string, unknown>;
}

export interface ClothingCreate {
  name: string;
  image: string;
  description?: string;
  category: Category;
  subcategory: string;
  primary_color: string;
  secondary_color?: string;
  pattern?: string;
  material?: string;
  brand?: string;
  size?: string;
  fit?: string;
  season: Season;
  occasion: Occasion;
  purchase_date?: string;
  favorite?: boolean;
  status?: Status;
}

export interface ClothingUpdate extends Partial<ClothingCreate> {}

export interface ClothingStatusUpdate { status: Status; }
export interface ClothingFavoriteUpdate { favorite: boolean; }

export interface ClothingFilters {
  category?: Category;
  subcategory?: string;
  status?: Status;
  season?: Season;
  occasion?: Occasion;
  favorite?: boolean;
  color?: string;
  search?: string;
  sort_by?: SortOption;
  skip?: number;
  limit?: number;
}

// Outfit types
export interface Outfit {
  id: string;
  user_id: string;
  name: string;
  occasion: Occasion;
  notes?: string;
  favorite: boolean;
  items: Clothing[];
  created_at: string;
  updated_at: string;
}

export interface OutfitCreate {
  name: string;
  occasion: Occasion;
  notes?: string;
  favorite?: boolean;
  item_ids: string[];
}

export interface OutfitUpdate extends Partial<OutfitCreate> {}

// Dashboard types
export interface DashboardStats {
  total_clothes: number;
  total_outfits: number;
  favorite_outfits_count: number;
  laundry_items: number;
  unavailable_items: number;
  recent_uploads: Clothing[];
}

// Auth types
export interface AuthUser {
  id: string;
  email: string;
}
