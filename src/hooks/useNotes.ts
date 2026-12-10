// Notes hooks (TanStack Query). Components use these, never the data functions directly.
// [NOMO-DECISION] Spec 03.3 / 15.3: every notes query key starts with 'notes'.
// After ANY change we invalidate ['notes'], so the list, the note page, Recent
// Notes, Quick Reminders and the dashboard count all refresh by themselves.
import {
  useQuery, useInfiniteQuery, useMutation, useQueryClient, keepPreviousData,
} from '@tanstack/react-query';
import * as api from '../data/notes';
import type { NoteInput, NoteRecord, NotesFilter } from '../types/records';

export const noteKeys = {
  all:       ['notes'] as const,
  list:      (f: NotesFilter) => ['notes', 'list', f] as const,
  recent:    (n: number) => ['notes', 'recent', n] as const,
  summary:   () => ['notes', 'summary'] as const,
  reminders: (n: number) => ['notes', 'reminders', n] as const,
  detail:    (id: string) => ['notes', 'detail', id] as const,
  replies:   (id: string) => ['notes', 'replies', id] as const,
  revisions: (id: string) => ['notes', 'revisions', id] as const,
};

// ── Reads ─────────────────────────────────────────────────────────────────────
// [NOMO-OFFLINE] Phase 11: serve these from IndexedDB when offline.

/** All-entries list with search / type / tag filters and "Load more". Replies never appear here. */
export function useNotesList(filter: NotesFilter) {
  return useInfiniteQuery({
    queryKey: noteKeys.list(filter),
    queryFn: ({ pageParam }) => api.fetchNotes({ ...filter, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    placeholderData: keepPreviousData, // keep old results on screen while a new search loads
  });
}

export function useRecentNotes(limit: number) {
  return useQuery({
    queryKey: noteKeys.recent(limit),
    queryFn: () => api.fetchNotes({ limit }).then((p) => p.items),
  });
}

export function useNotesSummary() {
  return useQuery({ queryKey: noteKeys.summary(), queryFn: api.fetchNotesSummary });
}

export function useReminders(limit: number) {
  return useQuery({ queryKey: noteKeys.reminders(limit), queryFn: () => api.fetchReminders({ limit }) });
}

export function useNote(id: string | undefined) {
  return useQuery({
    queryKey: noteKeys.detail(id ?? ''),
    queryFn: () => api.fetchNote(id as string),
    enabled: !!id,
  });
}

export function useNoteReplies(id: string | undefined) {
  return useQuery({
    queryKey: noteKeys.replies(id ?? ''),
    queryFn: () => api.fetchReplies(id as string),
    enabled: !!id,
  });
}

export function useNoteRevisions(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: noteKeys.revisions(id ?? ''),
    queryFn: () => api.fetchRevisions(id as string),
    enabled: !!id && enabled,
  });
}

// ── Writes ────────────────────────────────────────────────────────────────────
// [NOMO-OFFLINE] Phase 11: queue these when offline; show "Pending" until the
// server confirms. Never report "Saved" before the server says so (spec 17.5).

function useInvalidateNotes() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: noteKeys.all });
}

export function useCreateNote() {
  const qc = useQueryClient();
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (input: NoteInput) => api.createNote(input),
    onSuccess: (note) => {
      qc.setQueryData(noteKeys.detail(note.id), note);
      return invalidate();
    },
  });
}

export function useUpdateNote(id: string) {
  const qc = useQueryClient();
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (input: NoteInput) => api.updateNote(id, input),
    onSuccess: (note) => {
      qc.setQueryData(noteKeys.detail(id), note);
      return invalidate();
    },
  });
}

/** Tick / untick a reminder. Works from the dashboard and from the note page. */
export function useToggleReminder() {
  const qc = useQueryClient();
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) => api.updateNote(id, { completed }),
    onSuccess: (note: NoteRecord) => {
      qc.setQueryData(noteKeys.detail(note.id), note);
      return invalidate();
    },
  });
}

export function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteNote(id),
    onSuccess: (_void, id) => {
      // Refresh everything except the deleted note's own queries (they would 404),
      // then drop those once the page has navigated away.
      const ofDeleted = (key: readonly unknown[]) => key[0] === 'notes' && key[2] === id;
      void qc.invalidateQueries({ queryKey: noteKeys.all, predicate: (q) => !ofDeleted(q.queryKey) });
      setTimeout(() => qc.removeQueries({ predicate: (q) => ofDeleted(q.queryKey) }), 0);
    },
  });
}

export function useAddReply(noteId: string) {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (body: string) => api.addReply(noteId, body),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteReply(noteId: string) {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (replyId: string) => api.deleteReply(noteId, replyId),
    onSuccess: () => invalidate(),
  });
}
