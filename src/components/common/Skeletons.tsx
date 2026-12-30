export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-sand-border bg-ivory p-3">
      <div className="aspect-[4/5] w-full animate-pulse rounded-lg bg-sand" />
      <div className="mt-3 space-y-2">
        <div className="h-3 w-1/3 animate-pulse rounded bg-sand" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-sand" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-sand" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}
