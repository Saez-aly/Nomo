// Foods hooks (TanStack Query). Components use these, never the data functions directly.
// [NOMO-DECISION] Spec 03.3 / 15.3: every foods key starts with 'foods'. After ANY
// change we refresh ['foods'] (list, page, dashboard count) and the note pages'
// "linked records" (['notes', 'links']), so every view updates by itself.
import {
  useQuery, useInfiniteQuery, useMutation, useQueryClient, keepPreviousData,
} from '@tanstack/react-query';
import * as api from '../data/foods';
import type { FoodInput, FoodsFilter } from '../types/records';

export const foodKeys = {
  all:     ['foods'] as const,
  list:    (f: FoodsFilter) => ['foods', 'list', f] as const,
  summary: () => ['foods', 'summary'] as const,
  detail:  (id: string) => ['foods', 'detail', id] as const,
};

// [NOMO-OFFLINE] Phase 11: serve reads from IndexedDB when offline.

export function useFoodsList(filter: FoodsFilter) {
  return useInfiniteQuery({
    queryKey: foodKeys.list(filter),
    queryFn: ({ pageParam }) => api.fetchFoods({ ...filter, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
  });
}

export function useFoodsSummary() {
  return useQuery({ queryKey: foodKeys.summary(), queryFn: api.fetchFoodsSummary });
}

export function useFood(id: string | undefined) {
  return useQuery({
    queryKey: foodKeys.detail(id ?? ''),
    queryFn: () => api.fetchFood(id as string),
    enabled: !!id,
  });
}

// [NOMO-OFFLINE] Phase 11: queue writes when offline; never show "Saved" before the server confirms.

function useInvalidateFoods() {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: foodKeys.all }),
    qc.invalidateQueries({ queryKey: ['notes', 'links'] }),
  ]);
}

export function useCreateFood() {
  const qc = useQueryClient();
  const invalidate = useInvalidateFoods();
  return useMutation({
    mutationFn: (input: FoodInput) => api.createFood(input),
    onSuccess: (food) => {
      qc.setQueryData(foodKeys.detail(food.id), food);
      return invalidate();
    },
  });
}

export function useUpdateFood(id: string) {
  const qc = useQueryClient();
  const invalidate = useInvalidateFoods();
  return useMutation({
    mutationFn: (input: FoodInput) => api.updateFood(id, input),
    onSuccess: (food) => {
      qc.setQueryData(foodKeys.detail(id), food);
      return invalidate();
    },
  });
}

export function useDeleteFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteFood(id),
    onSuccess: (_void, id) => {
      // Refresh everything except the deleted food's own page (it would 404),
      // then drop that once the page has navigated away.
      const ofDeleted = (key: readonly unknown[]) => key[0] === 'foods' && key[2] === id;
      void qc.invalidateQueries({ queryKey: foodKeys.all, predicate: (q) => !ofDeleted(q.queryKey) });
      void qc.invalidateQueries({ queryKey: ['notes', 'links'] });
      setTimeout(() => qc.removeQueries({ predicate: (q) => ofDeleted(q.queryKey) }), 0);
    },
  });
}
