// Favorites hooks (TanStack Query). Every favorites key starts with 'favorites'.
// After ANY change we refresh ['favorites'] and the note pages' linked records.
import {
  useQuery, useInfiniteQuery, useMutation, useQueryClient, keepPreviousData,
} from '@tanstack/react-query';
import * as api from '../data/favorites';
import type { FavoriteInput, FavoritesFilter } from '../types/records';

export const favoriteKeys = {
  all:     ['favorites'] as const,
  list:    (f: FavoritesFilter) => ['favorites', 'list', f] as const,
  summary: () => ['favorites', 'summary'] as const,
  detail:  (id: string) => ['favorites', 'detail', id] as const,
};

// [NOMO-OFFLINE] Phase 11: serve reads from IndexedDB when offline.

export function useFavoritesList(filter: FavoritesFilter, enabled = true) {
  return useInfiniteQuery({
    queryKey: favoriteKeys.list(filter),
    queryFn: ({ pageParam }) => api.fetchFavorites({ ...filter, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useFavoritesSummary() {
  return useQuery({ queryKey: favoriteKeys.summary(), queryFn: api.fetchFavoritesSummary });
}

export function useFavorite(id: string | undefined) {
  return useQuery({
    queryKey: favoriteKeys.detail(id ?? ''),
    queryFn: () => api.fetchFavorite(id as string),
    enabled: !!id,
  });
}

// [NOMO-OFFLINE] Phase 11: queue writes when offline; never show "Saved" before the server confirms.

function useInvalidateFavorites() {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: favoriteKeys.all }),
    qc.invalidateQueries({ queryKey: ['notes', 'links'] }),
  ]);
}

export function useCreateFavorite() {
  const qc = useQueryClient();
  const invalidate = useInvalidateFavorites();
  return useMutation({
    mutationFn: (input: FavoriteInput) => api.createFavorite(input),
    onSuccess: (fav) => {
      qc.setQueryData(favoriteKeys.detail(fav.id), fav);
      return invalidate();
    },
  });
}

export function useUpdateFavorite(id: string) {
  const qc = useQueryClient();
  const invalidate = useInvalidateFavorites();
  return useMutation({
    mutationFn: (input: FavoriteInput) => api.updateFavorite(id, input),
    onSuccess: (fav) => {
      qc.setQueryData(favoriteKeys.detail(id), fav);
      return invalidate();
    },
  });
}

export function useDeleteFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteFavorite(id),
    onSuccess: (_void, id) => {
      const ofDeleted = (key: readonly unknown[]) => key[0] === 'favorites' && key[2] === id;
      void qc.invalidateQueries({ queryKey: favoriteKeys.all, predicate: (q) => !ofDeleted(q.queryKey) });
      void qc.invalidateQueries({ queryKey: ['notes', 'links'] });
      setTimeout(() => qc.removeQueries({ predicate: (q) => ofDeleted(q.queryKey) }), 0);
    },
  });
}
