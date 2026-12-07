"use client";

import { useSyncExternalStore } from "react";

import type { BlogPostListItem, BlogPostStatus } from "../types/blog";

interface OptimisticUpsert {
  post: BlogPostListItem;
  recordedAt: number;
}

interface OptimisticDelete {
  id: string;
  recordedAt: number;
}

export interface OptimisticBlogOverlay {
  upserts: OptimisticUpsert[];
  deletes: OptimisticDelete[];
}

const OVERLAY_TTL_MS = 15_000;
const EMPTY_OVERLAY: OptimisticBlogOverlay = { upserts: [], deletes: [] };

let currentOverlay: OptimisticBlogOverlay = EMPTY_OVERLAY;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function pruneExpired(overlay: OptimisticBlogOverlay): OptimisticBlogOverlay {
  const now = Date.now();
  const upserts = overlay.upserts.filter((u) => now - u.recordedAt < OVERLAY_TTL_MS);
  const deletes = overlay.deletes.filter((d) => now - d.recordedAt < OVERLAY_TTL_MS);
  if (upserts.length === 0 && deletes.length === 0) {
    return EMPTY_OVERLAY;
  }
  return { upserts, deletes };
}

export function recordOptimisticBlogUpsert(post: BlogPostListItem): void {
  const now = Date.now();
  const base = pruneExpired(currentOverlay);
  const upserts = [
    { post, recordedAt: now },
    ...base.upserts.filter((u) => u.post.id !== post.id),
  ];
  const deletes = base.deletes.filter((d) => d.id !== post.id);
  currentOverlay = { upserts, deletes };
  notifyListeners();
}

export function recordOptimisticBlogDelete(id: string): void {
  const now = Date.now();
  const base = pruneExpired(currentOverlay);
  const upserts = base.upserts.filter((u) => u.post.id !== id);
  const deletes = [{ id, recordedAt: now }, ...base.deletes.filter((d) => d.id !== id)];
  currentOverlay = { upserts, deletes };
  notifyListeners();
}

export function clearOptimisticBlogEntry(id: string): void {
  const upserts = currentOverlay.upserts.filter((u) => u.post.id !== id);
  const deletes = currentOverlay.deletes.filter((d) => d.id !== id);
  currentOverlay = upserts.length === 0 && deletes.length === 0 ? EMPTY_OVERLAY : { upserts, deletes };
  notifyListeners();
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): OptimisticBlogOverlay {
  return currentOverlay;
}

function getServerSnapshot(): OptimisticBlogOverlay {
  return EMPTY_OVERLAY;
}

export function useOptimisticBlogOverlay(): OptimisticBlogOverlay {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function matchesFilters(
  post: BlogPostListItem,
  statusFilter: BlogPostStatus | "all",
  search: string,
): boolean {
  if (statusFilter !== "all" && post.status !== statusFilter) {
    return false;
  }
  const query = search.trim().toLowerCase();
  if (!query) {
    return true;
  }
  return (
    post.title.toLowerCase().includes(query) ||
    (post.excerpt?.toLowerCase().includes(query) ?? false) ||
    post.slug.toLowerCase().includes(query)
  );
}

function computeStatusDelta(
  oldStatus: BlogPostStatus | null,
  newStatus: BlogPostStatus | null,
  target: BlogPostStatus,
): number {
  const was = oldStatus === target ? 1 : 0;
  const isNow = newStatus === target ? 1 : 0;
  return isNow - was;
}

export interface MergedBlogState {
  items: BlogPostListItem[];
  totalDelta: number;
  publishedDelta: number;
  draftDelta: number;
}

function appendRemainingUpserts(
  items: BlogPostListItem[],
  upserts: Iterable<{ post: BlogPostListItem }>,
  statusFilter: BlogPostStatus | "all",
  search: string,
): { totalDelta: number; publishedDelta: number; draftDelta: number } {
  let totalDelta = 0;
  let publishedDelta = 0;
  let draftDelta = 0;

  for (const { post } of upserts) {
    totalDelta += 1;
    publishedDelta += computeStatusDelta(null, post.status, "published");
    draftDelta += computeStatusDelta(null, post.status, "draft");
    if (matchesFilters(post, statusFilter, search)) {
      items.unshift(post);
    }
  }

  return { totalDelta, publishedDelta, draftDelta };
}

export function mergeOptimisticBlogPosts(
  serverPosts: BlogPostListItem[],
  overlay: OptimisticBlogOverlay,
  filters?: { status?: BlogPostStatus | "all"; search?: string },
): MergedBlogState {
  if (overlay.upserts.length === 0 && overlay.deletes.length === 0) {
    return { items: serverPosts, totalDelta: 0, publishedDelta: 0, draftDelta: 0 };
  }

  const deletedSet = new Set(overlay.deletes.map((d) => d.id));
  const upsertMap = new Map(overlay.upserts.map((u) => [u.post.id, u]));
  const statusFilter = filters?.status ?? "all";
  const search = filters?.search ?? "";
  const items: BlogPostListItem[] = [];
  let totalDelta = 0;
  let publishedDelta = 0;
  let draftDelta = 0;

  for (const row of serverPosts) {
    if (deletedSet.has(row.id)) {
      totalDelta -= 1;
      publishedDelta += computeStatusDelta(row.status, null, "published");
      draftDelta += computeStatusDelta(row.status, null, "draft");
      continue;
    }

    const pending = upsertMap.get(row.id);
    if (pending) {
      upsertMap.delete(row.id);
      const staleOnServer =
        new Date(row.updatedAt).getTime() < new Date(pending.post.updatedAt).getTime() - 1500;
      if (staleOnServer) {
        publishedDelta += computeStatusDelta(row.status, pending.post.status, "published");
        draftDelta += computeStatusDelta(row.status, pending.post.status, "draft");
        if (matchesFilters(pending.post, statusFilter, search)) {
          items.push(pending.post);
        } else {
          totalDelta -= 1;
        }
        continue;
      }
    }

    items.push(row);
  }

  const added = appendRemainingUpserts(items, upsertMap.values(), statusFilter, search);
  return {
    items,
    totalDelta: totalDelta + added.totalDelta,
    publishedDelta: publishedDelta + added.publishedDelta,
    draftDelta: draftDelta + added.draftDelta,
  };
}
