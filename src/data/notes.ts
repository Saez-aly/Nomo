// Notes data functions: one per /api/notes endpoint. They unwrap the server's
// { ok: true, data } envelope so hooks and components get plain values.
// [NOMO-OFFLINE] Phase 11: reads fall back to IndexedDB; writes (create, update,
// delete, replies) go through the sync queue using clientId as the mutation id.
import { apiGet, apiPost, apiPatch, apiDelete } from '../lib/apiClient';
import { NOTES_PAGE_SIZE } from '../config/nomo';
import type {
  NoteRecord, NotesPage, NotesSummary, NoteReply, NoteHistory, NoteInput, NotesFilter,
} from '../types/records';

type Envelope<T> = { ok: true; data: T };
const unwrap = <T>(p: Promise<Envelope<T>>): Promise<T> => p.then((r) => r.data);

/** Builds ?a=1&b=2, skipping empty values. */
function query(params: Record<string, string | number | boolean | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `?${s}` : '';
}

const enc = encodeURIComponent;

export function fetchNotes(filter: NotesFilter & { page?: number; limit?: number } = {}): Promise<NotesPage> {
  const { search, typeKey, tag, page = 1, limit = NOTES_PAGE_SIZE } = filter;
  return unwrap(apiGet<Envelope<NotesPage>>(`/notes${query({ search, typeKey, tag, page, limit })}`));
}

export function fetchNote(id: string): Promise<NoteRecord> {
  return unwrap(apiGet<Envelope<NoteRecord>>(`/notes/${enc(id)}`));
}

export function fetchNotesSummary(): Promise<NotesSummary> {
  return unwrap(apiGet<Envelope<NotesSummary>>('/notes/summary'));
}

export function fetchReminders(opts: { limit?: number; includeCompleted?: boolean } = {}): Promise<NoteRecord[]> {
  return unwrap(apiGet<Envelope<NoteRecord[]>>(`/notes/reminders${query(opts)}`));
}

export function fetchReplies(noteId: string): Promise<NoteReply[]> {
  return unwrap(apiGet<Envelope<NoteReply[]>>(`/notes/${enc(noteId)}/replies`));
}

export function fetchRevisions(noteId: string): Promise<NoteHistory> {
  return unwrap(apiGet<Envelope<NoteHistory>>(`/notes/${enc(noteId)}/revisions`));
}

export function createNote(input: NoteInput): Promise<NoteRecord> {
  return unwrap(apiPost<Envelope<NoteRecord>>('/notes', input));
}

export function updateNote(id: string, input: NoteInput): Promise<NoteRecord> {
  return unwrap(apiPatch<Envelope<NoteRecord>>(`/notes/${enc(id)}`, input));
}

export function deleteNote(id: string): Promise<void> {
  return apiDelete(`/notes/${enc(id)}`);
}

export function addReply(noteId: string, body: string): Promise<NoteReply> {
  return unwrap(apiPost<Envelope<NoteReply>>(`/notes/${enc(noteId)}/replies`, { body }));
}

export function deleteReply(noteId: string, replyId: string): Promise<void> {
  return apiDelete(`/notes/${enc(noteId)}/replies/${enc(replyId)}`);
}
