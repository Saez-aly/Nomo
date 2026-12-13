// Favorites data functions: one per /api/favorites endpoint (spec 07).
// [NOMO-OFFLINE] Phase 11: reads fall back to IndexedDB; writes go through the
// sync queue using clientId as the mutation id.
import { apiGet, apiPost, apiPatch, apiDelete } from '../lib/apiClient';
import { FAVORITES_PAGE_SIZE } from '../config/nomo';
import { queryString } from './foods';
import type {
  FavoriteRecord, FavoriteInput, FavoritesFilter, RecordsPage, RecordsSummary, NoteLinks,
} from '../types/records';

type Envelope<T> = { ok: true; data: T };
const unwrap = <T>(p: Promise<Envelope<T>>): Promise<T> => p.then((r) => r.data);
const enc = encodeURIComponent;

export function fetchFavorites(
  filter: FavoritesFilter & { page?: number; limit?: number } = {},
): Promise<RecordsPage<FavoriteRecord>> {
  const { search, tag, category, foodId, page = 1, limit = FAVORITES_PAGE_SIZE } = filter;
  return unwrap(apiGet<Envelope<RecordsPage<FavoriteRecord>>>(
    `/favorites${queryString({ search, tag, category, foodId, page, limit })}`,
  ));
}

export function fetchFavoritesSummary(): Promise<RecordsSummary> {
  return unwrap(apiGet<Envelope<RecordsSummary>>('/favorites/summary'));
}

export function fetchFavorite(id: string): Promise<FavoriteRecord> {
  return unwrap(apiGet<Envelope<FavoriteRecord>>(`/favorites/${enc(id)}`));
}

export function createFavorite(input: FavoriteInput): Promise<FavoriteRecord> {
  return unwrap(apiPost<Envelope<FavoriteRecord>>('/favorites', input));
}

export function updateFavorite(id: string, input: FavoriteInput): Promise<FavoriteRecord> {
  return unwrap(apiPatch<Envelope<FavoriteRecord>>(`/favorites/${enc(id)}`, input));
}

export function deleteFavorite(id: string): Promise<void> {
  return apiDelete(`/favorites/${enc(id)}`);
}

/** Foods and favorites made from one note (GET /api/notes/:id/linked). */
export function fetchNoteLinks(noteId: string): Promise<NoteLinks> {
  return unwrap(apiGet<Envelope<NoteLinks>>(`/notes/${enc(noteId)}/linked`));
}
