// Record links (spec 15). A food or favorite stores only a reference to its
// source note / food; these hooks load the linked record so pages show its
// CURRENT name, or "… was deleted" (D-011 pick 3: links are checked at read time).
// [NOMO-CHANGEPOINT] Phase 10: the relationship service adds gifts, events, people, photos.
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../lib/apiClient';
import { fetchNote } from '../data/notes';
import { fetchFood } from '../data/foods';
import { fetchNoteLinks } from '../data/favorites';
import { noteKeys } from './useNotes';
import { foodKeys } from './useFoods';

// A 404 means "deleted": answer at once instead of retrying three times.
const retryUnlessGone = (count: number, err: Error) =>
  !(err instanceof ApiError && err.status === 404) && count < 3;

/** Same cache entry as useNote(id), so the note page and the link share data. */
export function useLinkedNote(id: string | undefined) {
  return useQuery({
    queryKey: noteKeys.detail(id ?? ''),
    queryFn: () => fetchNote(id as string),
    enabled: !!id,
    retry: retryUnlessGone,
  });
}

/** Same cache entry as useFood(id). */
export function useLinkedFood(id: string | undefined) {
  return useQuery({
    queryKey: foodKeys.detail(id ?? ''),
    queryFn: () => fetchFood(id as string),
    enabled: !!id,
    retry: retryUnlessGone,
  });
}

// Starts with 'notes' on purpose: note changes refresh it, and deleting the
// note drops it (useDeleteNote removes ['notes', *, id]).
export const noteLinksKey = (noteId: string) => ['notes', 'links', noteId] as const;

/** Foods and favorites made from one note. */
export function useNoteLinks(noteId: string | undefined) {
  return useQuery({
    queryKey: noteLinksKey(noteId ?? ''),
    queryFn: () => fetchNoteLinks(noteId as string),
    enabled: !!noteId,
  });
}
