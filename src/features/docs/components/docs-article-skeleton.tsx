import type { JSX } from "react";

import { Skeleton } from "@/shared/components/ui/skeleton";

export function DocsArticleSkeleton(): JSX.Element {
  return (
    <>
      <div className="min-w-0 flex-1 space-y-6">
        <div className="space-y-3 border-b border-border/70 pb-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-8 w-28 rounded-lg" />
          </div>
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-5 w-5/6" />
        </div>

        <div className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="my-6 h-36 w-full rounded-xl" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>

      <aside className="hidden w-56 shrink-0 xl:block">
        <div className="space-y-2.5 pl-3">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
      </aside>
    </>
  );
}

