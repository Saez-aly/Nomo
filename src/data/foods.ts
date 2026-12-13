// Foods data functions: one per /api/foods endpoint (spec 06). They unwrap the
// server's { ok: true, data } envelope so hooks get plain values.
// [NOMO-OFFLINE] Phase 11: reads fall back to IndexedDB; writes go through the
// sync queue using clientId as the mutation id.
import { apiGet, apiPost, apiPatch, apiDelete } from '../lib/apiClient';
import { FOODS_PAGE_SIZE } from '../config/nomo';
import type { FoodRecord, FoodInput, FoodsFilter, RecordsPage, RecordsSummary } from '../types/records';

type Envelope<T> = { ok: true; data: T };
const unwrap = <T>(p: Promise<Envelope<T>>): Promise<T> => p.then((r) => r.data);
const enc = encodeURIComponent;

/** Builds ?a=1&b=2, skipping empty values. */
export function queryString(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') qs.set(k, String(v));
  const s = qs.toString();
  return s ? `?${s}` : '';
}

export function fetchFoods(filter: FoodsFilter & { page?: number; limit?: number } = {}): Promise<RecordsPage<FoodRecord>> {
  const { search, classification, page = 1, limit = FOODS_PAGE_SIZE } = filter;
  return unwrap(apiGet<Envelope<RecordsPage<FoodRecord>>>(`/foods${queryString({ search, classification, page, limit })}`));
}

export function fetchFoodsSummary(): Promise<RecordsSummary> {
  return unwrap(apiGet<Envelope<RecordsSummary>>('/foods/summary'));
}

export function fetchFood(id: string): Promise<FoodRecord> {
  return unwrap(apiGet<Envelope<FoodRecord>>(`/foods/${enc(id)}`));
}

export function createFood(input: FoodInput): Promise<FoodRecord> {
  return unwrap(apiPost<Envelope<FoodRecord>>('/foods', input));
}

export function updateFood(id: string, input: FoodInput): Promise<FoodRecord> {
  return unwrap(apiPatch<Envelope<FoodRecord>>(`/foods/${enc(id)}`, input));
}

export function deleteFood(id: string): Promise<void> {
  return apiDelete(`/foods/${enc(id)}`);
}
