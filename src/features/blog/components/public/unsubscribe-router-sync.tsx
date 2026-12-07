"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function UnsubscribeRouterSync({ shouldRefresh }: { shouldRefresh: boolean }): null {
  const router = useRouter();

  useEffect(() => {
    if (shouldRefresh) {
      router.refresh();
    }
  }, [router, shouldRefresh]);

  return null;
}
