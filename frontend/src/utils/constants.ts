import type { Category, Season, Occasion, Status, SortOption } from '../types';

export const CATEGORIES: Category[] = [
  'Topwear', 'Bottomwear', 'Footwear', 'Outerwear',
  'Accessories', 'Ethnic', 'Sportswear', 'Sleepwear', 'Formal',
];

export const SUBCATEGORIES: Record<string, string[]> = {
  Topwear:    ['T-Shirt', 'Shirt', 'Hoodie', 'Sweater', 'Tank Top', 'Kurta', 'Polo', 'Jacket'],
  Bottomwear: ['Jeans', 'Cargo', 'Trouser', 'Jogger', 'Shorts', 'Skirt', 'Leggings'],
  Footwear:   ['Sneakers', 'Boots', 'Sandals', 'Formal Shoes', 'Slippers'],
  Outerwear:  ['Coat', 'Blazer', 'Windbreaker', 'Vest', 'Parka'],
  Accessories:['Belt', 'Watch', 'Cap', 'Sunglasses', 'Bag', 'Scarf', 'Jewelry'],
  Ethnic:     ['Kurta Set', 'Saree', 'Lehenga', 'Sherwani', 'Dhoti', 'Salwar Suit'],
  Sportswear: ['Jersey', 'Track Pants', 'Sports Shorts', 'Sports Tee', 'Sports Jacket'],
  Sleepwear:  ['Pajamas', 'Nightgown', 'Sleep Shorts', 'Robe'],
  Formal:     ['Suit', 'Dress Shirt', 'Tie', 'Dress Pants', 'Blazer'],
};

export const STATUSES: Status[] = [
  'Available', 'In Laundry', 'Unavailable', 'Donated', 'Archived',
];

export const SEASONS: Season[] = [
  'Summer', 'Winter', 'Monsoon', 'Spring', 'Autumn', 'All Season',
];

export const OCCASIONS: Occasion[] = [
  'Casual', 'Formal', 'Office', 'Party', 'Wedding', 'Gym', 'Travel', 'College', 'Festival',
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest',           label: 'Newest first' },
  { value: 'oldest',           label: 'Oldest first' },
  { value: 'alphabetical',     label: 'A → Z' },
  { value: 'recently_updated', label: 'Recently updated' },
];

export const FIT_OPTIONS = ['Slim', 'Regular', 'Relaxed', 'Oversized', 'Skinny', 'Wide Leg'];

export const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', '38', '40', '42'];

export const PATTERN_OPTIONS = ['Solid', 'Striped', 'Checked', 'Floral', 'Printed', 'Textured', 'Geometric', 'Abstract'];

export const MATERIAL_OPTIONS = ['Cotton', 'Polyester', 'Linen', 'Denim', 'Wool', 'Silk', 'Leather', 'Synthetic', 'Chiffon', 'Velvet'];

export const COLOR_OPTIONS = [
  'Black', 'White', 'Grey', 'Navy', 'Blue', 'Red', 'Green', 'Yellow',
  'Orange', 'Purple', 'Pink', 'Brown', 'Beige', 'Maroon', 'Olive', 'Teal',
];
