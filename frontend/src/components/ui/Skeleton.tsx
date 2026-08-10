import clsx from 'clsx';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={clsx('skeleton', className)} />;
}

export function ClothingCardSkeleton() {
  return (
    <div className="bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/30">
      <Skeleton className="aspect-fashion w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-3/4 rounded-full" />
        <Skeleton className="h-3 w-1/2 rounded-full" />
        <Skeleton className="h-5 w-1/3 rounded-full mt-3" />
      </div>
    </div>
  );
}

export function OutfitCardSkeleton() {
  return (
    <div className="bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/30">
      <Skeleton className="aspect-outfit w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-3/4 rounded-full" />
        <Skeleton className="h-3 w-1/2 rounded-full" />
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30">
      <Skeleton className="h-8 w-8 rounded-xl mb-3" />
      <Skeleton className="h-8 w-16 rounded-lg mb-1" />
      <Skeleton className="h-3 w-24 rounded-full" />
    </div>
  );
}

export function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-4 p-3">
      <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-2/3 rounded-full" />
        <Skeleton className="h-3 w-1/3 rounded-full" />
      </div>
    </div>
  );
}
