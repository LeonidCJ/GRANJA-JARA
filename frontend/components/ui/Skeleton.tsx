'use client';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded-xl ${className}`}
    />
  );
}

export function AccountPortalSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando tu cuenta"
      className="min-h-screen bg-cream-100 pt-22 sm:pt-26 pb-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Cabecera skeleton */}
        <div className="bg-white rounded-[26px] border border-stone-200/80 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Skeleton className="w-14 h-14 rounded-2xl shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-40 rounded-lg" />
              <Skeleton className="h-3.5 w-56 rounded-lg" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-10 rounded-xl" />
          </div>
        </div>

        {/* Barra móvil skeleton */}
        <div className="lg:hidden grid grid-cols-5 gap-1.5 bg-white p-1.5 rounded-2xl border border-stone-200/80">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 rounded-xl" />
          ))}
        </div>

        {/* 2 columnas skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="hidden lg:block lg:col-span-3 bg-white rounded-[24px] border border-stone-200/80 p-3 space-y-2.5">
            <Skeleton className="h-3 w-24 rounded-md mx-2" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-xl" />
            ))}
          </div>

          <div className="lg:col-span-9 space-y-5">
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2"
                >
                  <Skeleton className="h-3 w-16 rounded-md" />
                  <Skeleton className="h-7 w-10 rounded-lg" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-[24px] border border-stone-200/80 p-5 space-y-4"
                >
                  <div className="flex justify-between gap-2">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32 rounded-md" />
                      <Skeleton className="h-3 w-44 rounded-md" />
                    </div>
                    <Skeleton className="h-6 w-20 rounded-lg" />
                  </div>
                  <Skeleton className="h-2 w-full rounded-full" />
                  <div className="space-y-2.5 py-2">
                    <Skeleton className="h-10 w-full rounded-xl" />
                    <Skeleton className="h-10 w-4/5 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrdersListSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando pedidos"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4"
    >
      {Array.from({ length: 2 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-[24px] border border-stone-200/80 p-5 space-y-4"
        >
          <div className="flex justify-between gap-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-3 w-44 rounded-md" />
            </div>
            <Skeleton className="h-6 w-20 rounded-lg" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
          <div className="space-y-2.5">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-3/4 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
