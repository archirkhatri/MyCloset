import { useCallback } from 'react';
import type { ClothingFilters, Category, Status, Season, Occasion, SortOption } from '../../types';
import {
  CATEGORIES,
  STATUSES,
  SEASONS,
  OCCASIONS,
  SORT_OPTIONS,
  SUBCATEGORIES,
} from '../../utils/constants';
import Input from '../ui/Input';

interface ClothingFiltersProps {
  filters: ClothingFilters;
  onChange: (filters: ClothingFilters) => void;
}

export default function ClothingFiltersBar({ filters, onChange }: ClothingFiltersProps) {
  const set = useCallback(
    (patch: Partial<ClothingFilters>) => onChange({ ...filters, ...patch, skip: 0 }),
    [filters, onChange],
  );

  const subcatOptions = filters.category ? SUBCATEGORIES[filters.category] ?? [] : [];
  const hasActiveFilters = !!(
    filters.category ||
    filters.subcategory ||
    filters.status ||
    filters.season ||
    filters.occasion ||
    filters.favorite !== undefined ||
    filters.color
  );

  return (
    <div className="space-y-4">
      {/* Search + Sort row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            icon="search"
            placeholder="Search by name, brand, color…"
            value={filters.search ?? ''}
            onChange={(e) => set({ search: e.target.value || undefined })}
          />
        </div>
        <select
          value={filters.sort_by ?? 'newest'}
          onChange={(e) => set({ sort_by: e.target.value as SortOption })}
          className="form-input w-full sm:w-44 appearance-none cursor-pointer"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Filter chips row */}
      <div className="flex gap-2 flex-wrap items-center">
        {/* Category */}
        <select
          value={filters.category ?? ''}
          onChange={(e) =>
            set({ category: (e.target.value as Category) || undefined, subcategory: undefined })
          }
          className="text-label-sm px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant cursor-pointer hover:border-primary transition-colors appearance-none"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* Subcategory — only shown when category is selected */}
        {subcatOptions.length > 0 && (
          <select
            value={filters.subcategory ?? ''}
            onChange={(e) => set({ subcategory: e.target.value || undefined })}
            className="text-label-sm px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant cursor-pointer hover:border-primary transition-colors appearance-none"
          >
            <option value="">All subcategories</option>
            {subcatOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}

        {/* Status */}
        <select
          value={filters.status ?? ''}
          onChange={(e) => set({ status: (e.target.value as Status) || undefined })}
          className="text-label-sm px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant cursor-pointer hover:border-primary transition-colors appearance-none"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {/* Season */}
        <select
          value={filters.season ?? ''}
          onChange={(e) => set({ season: (e.target.value as Season) || undefined })}
          className="text-label-sm px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant cursor-pointer hover:border-primary transition-colors appearance-none"
        >
          <option value="">All seasons</option>
          {SEASONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {/* Occasion */}
        <select
          value={filters.occasion ?? ''}
          onChange={(e) => set({ occasion: (e.target.value as Occasion) || undefined })}
          className="text-label-sm px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant cursor-pointer hover:border-primary transition-colors appearance-none"
        >
          <option value="">All occasions</option>
          {OCCASIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>

        {/* Favorites toggle */}
        <button
          onClick={() =>
            set({ favorite: filters.favorite === true ? undefined : true })
          }
          className={`text-label-sm px-3 py-1.5 rounded-full border transition-colors flex items-center gap-1.5 ${
            filters.favorite === true
              ? 'border-error bg-error-container text-on-error-container'
              : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary'
          }`}
        >
          <span className={`material-symbols-outlined text-[14px] ${filters.favorite ? 'icon-filled' : ''}`}>
            favorite
          </span>
          Favorites
        </button>

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            onClick={() =>
              onChange({
                search: filters.search,
                sort_by: filters.sort_by,
                skip: 0,
                limit: filters.limit,
              })
            }
            className="text-label-sm px-3 py-1.5 rounded-full border border-outline-variant/50 text-on-surface-variant hover:bg-surface-container transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[14px]">close</span>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
