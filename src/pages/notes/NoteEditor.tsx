// /notes/new and /notes/:id/edit — one editor for creating and editing.
// X (or Esc) closes; with unsaved changes it asks first. Ctrl/Cmd+Enter saves.
// "Saved" only appears after the server confirms (spec 17.5).
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { MapPin, X } from 'lucide-react';
import { useCreateNote, useNote, useUpdateNote } from '../../hooks/useNotes';
import { DEFAULT_NOTE_TYPE_KEY, NOTE_LIMITS, getNoteType } from '../../config/nomo';
import { parseDateInput, toDateInputText } from '../../lib/dates';
import { ApiError } from '../../lib/apiClient';
import type { NoteInput, NoteRecord } from '../../types/records';
import TypePicker from '../../components/notes/TypePicker';
import EmbedToolbar, { type EmbedKind } from '../../components/notes/EmbedToolbar';
import DateInput from '../../components/notes/DateInput';
import TagInput from '../../components/notes/TagInput';
import LinksInput from '../../components/notes/LinksInput';
import FormField, { describedBy, inputClass } from '../../components/ui/FormField';
import IconButton from '../../components/ui/IconButton';
import Button from '../../components/ui/Button';
import StatusMessage from '../../components/ui/StatusMessage';
import SaveStatus from '../../components/ui/SaveStatus';
import styles from '../../components/notes/notes.module.css';
import ui from '../../components/ui/ui.module.css';

interface Form {
  typeKey: string;
  title: string;
  body: string;
  tags: string[];
  links: string[];
  location: string;
  dateText: string;
  open: Record<EmbedKind, boolean>;
}

const emptyForm = (typeKey: string): Form => ({
  typeKey, title: '', body: '', tags: [], links: [], location: '', dateText: '',
  open: { link: false, location: false, date: getNoteType(typeKey).behavior === 'reminder' },
});

const fromNote = (n: NoteRecord): Form => ({
  typeKey: n.typeKey,
  title: n.title,
  body: n.body,
  tags: n.tags,
  links: n.links,
  location: n.location,
  dateText: toDateInputText(n.eventDate),
  open: { link: n.links.length > 0, location: !!n.location, date: !!n.eventDate },
});

/** What actually gets saved — used to tell whether anything changed. */
const snapshot = (f: Form | null) =>
  f && JSON.stringify([f.typeKey, f.title, f.body, f.tags,
    f.open.link ? f.links.filter((l) => l.trim()) : [],
    f.open.location ? f.location : '', f.open.date ? f.dateText : '']);

// [NOMO-OFFLINE] Phase 11: clientId doubles as the sync-queue mutation id.
// One id per editor visit: a double-click or retry returns the same note.
function newClientId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

export default function NoteEditor() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const existing = useNote(id);
  const create = useCreateNote();
  const update = useUpdateNote(id ?? '');
  const save = editing ? update : create;

  const startType = params.get('type') || DEFAULT_NOTE_TYPE_KEY;
  const [form, setForm] = useState<Form | null>(editing ? null : emptyForm(startType));
  const [initial, setInitial] = useState<string | null>(editing ? null : snapshot(emptyForm(startType)));
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const clientId = useRef(newClientId());
  const titleId = useId();
  const bodyId = useId();
  const locationId = useId();

  // Load the note once when editing.
  useEffect(() => {
    if (editing && existing.data && !form) {
      const f = fromNote(existing.data);
      setForm(f);
      setInitial(snapshot(f));
    }
  }, [editing, existing.data, form]);

  const dirty = !!form && snapshot(form) !== initial;

  // Warn before closing the browser tab with unsaved text.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // ── Leaving ────────────────────────────────────────────────────────────────
  const cameFromApp = location.key !== 'default';
  function leave() {
    if (cameFromApp) navigate(-1);
    else navigate(editing ? `/notes/${id}` : '/notes', { replace: true });
  }
  function requestClose() {
    if (dirty && !save.isPending) setConfirmDiscard(true);
    else leave();
  }

  if (editing && existing.isLoading) return <div className={styles.page}><StatusMessage kind="loading" title="Loading note…" /></div>;
  if (editing && existing.isError) {
    const gone = existing.error instanceof ApiError && existing.error.status === 404;
    return (
      <div className={styles.page}>
        <div className={styles.topBar}><span /><IconButton icon={X} label="Close" onClick={() => navigate('/notes')} /></div>
        <StatusMessage kind="error" title={gone ? "This note doesn't exist or was deleted" : "Couldn't load this note"}
          hint={gone ? undefined : existing.error.message} onRetry={gone ? undefined : () => existing.refetch()} />
      </div>
    );
  }
  if (!form) return null;

  const type = getNoteType(form.typeKey);
  const isReminder = type.behavior === 'reminder';
  const isNutshell = type.behavior === 'nutshell';
  const hasTitle = type.behavior === 'note';

  const serverFields = save.error instanceof ApiError ? save.error.fields : undefined;
  const errors: Record<string, string | undefined> = { ...serverFields, ...localErrors };
  const generalError = save.error && !serverFields ? save.error.message : undefined;

  const set = (patch: Partial<Form>) => {
    setForm((f) => (f ? { ...f, ...patch } : f));
    if (Object.keys(localErrors).length) setLocalErrors({});
  };

  function setType(key: string) {
    const reminder = getNoteType(key).behavior === 'reminder';
    set({ typeKey: key, open: { ...form!.open, date: reminder || form!.open.date } });
  }

  function toggle(kind: EmbedKind) {
    const on = !form!.open[kind];
    const patch: Partial<Form> = { open: { ...form!.open, [kind]: on } };
    if (!on && kind === 'link') patch.links = [];
    if (!on && kind === 'location') patch.location = '';
    if (!on && kind === 'date') patch.dateText = '';
    set(patch);
  }

  function submit(e?: FormEvent) {
    e?.preventDefault();
    if (!form || save.isPending) return;
    const f = form;
    const showDate = f.open.date || isReminder;
    const iso = f.dateText.trim() ? parseDateInput(f.dateText) : null;

    const local: Record<string, string> = {};
    if (!f.body.trim()) local.body = 'Please write something before saving.';
    if (hasTitle && !f.title.trim()) local.title = 'Please add a title.';
    if (isNutshell && f.body.length > NOTE_LIMITS.nutshell) local.body = `Keep it under ${NOTE_LIMITS.nutshell} characters.`;
    if (showDate && f.dateText.trim() && !iso) local.eventDate = "That date isn't valid. Try 120826 or 12/08/2026.";
    if (isReminder && !f.dateText.trim()) local.eventDate = 'Pick a date for this reminder.';
    setLocalErrors(local);
    if (Object.keys(local).length) return;

    const input: NoteInput = {
      typeKey: f.typeKey,
      title: hasTitle ? f.title : '',
      body: f.body,
      tags: f.tags,
      links: f.open.link ? f.links.map((l) => l.trim()).filter(Boolean) : [],
      location: f.open.location ? f.location : '',
      eventDate: showDate ? iso : null,
    };
    if (!editing) input.clientId = clientId.current;

    save.mutate(input, {
      onSuccess: (note) => {
        setInitial(snapshot(f)); // nothing unsaved any more
        navigate(`/notes/${note.id}`, { replace: true, state: { saved: true } });
      },
    });
  }

  const bodyMax = isNutshell ? NOTE_LIMITS.nutshell : NOTE_LIMITS.body;
  const showCounter = isNutshell || form.body.length > NOTE_LIMITS.body * 0.8;

  return (
    <div className={styles.page}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !confirmDiscard) { e.preventDefault(); requestClose(); }
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); }
      }}>
      <div className={styles.topBar}>
        <h1 className={styles.sectionTitle}>{editing ? 'Edit entry' : 'New entry'}</h1>
        <div className={styles.topBarGroup}>
          <SaveStatus state={save.isPending ? 'saving' : save.isError ? 'error' : 'idle'} />
          <IconButton icon={X} label="Close" onClick={requestClose} />
        </div>
      </div>

      {confirmDiscard && (
        <div className={styles.banner} role="alertdialog" aria-label="Discard changes?">
          <span>Discard your changes?</span>
          <span className={styles.bannerActions}>
            <Button size="sm" onClick={() => setConfirmDiscard(false)} autoFocus>Keep editing</Button>
            <Button size="sm" variant="danger" onClick={leave}>Discard</Button>
          </span>
        </div>
      )}

      {generalError && (
        <div className={`${styles.banner} ${styles.bannerError}`} role="alert">
          <span>Not saved: {generalError}</span>
          <Button size="sm" onClick={() => submit()}>Try again</Button>
        </div>
      )}

      <form className={`${styles.card} ${styles.editor}`} onSubmit={submit} noValidate>
        <div>
          <TypePicker value={form.typeKey} onChange={setType} />
          {(errors.typeKey || errors.completed) && <p className={ui.error}>{errors.typeKey ?? errors.completed}</p>}
        </div>

        {hasTitle && (
          <FormField id={titleId} label="Title" hideLabel error={errors.title}
            count={form.title.length > NOTE_LIMITS.title * 0.8 ? { used: form.title.length, max: NOTE_LIMITS.title } : undefined}>
            <input
              id={titleId}
              className={inputClass(undefined, styles.titleInput)}
              placeholder="Title"
              value={form.title}
              onChange={(e) => set({ title: e.target.value })}
              aria-describedby={describedBy(titleId)}
              aria-invalid={!!errors.title || undefined}
              autoFocus={!editing}
              maxLength={NOTE_LIMITS.title + 20}
            />
          </FormField>
        )}

        <FormField id={bodyId} label={isReminder ? 'What to do' : 'Text'} hideLabel error={errors.body}
          count={showCounter ? { used: form.body.length, max: bodyMax } : undefined}>
          <textarea
            id={bodyId}
            className={inputClass(errors.body, styles.bodyInput)}
            placeholder={isReminder ? 'e.g. Buy her cheesecake' : `${type.hint}…`}
            value={form.body}
            onChange={(e) => set({ body: e.target.value })}
            aria-describedby={describedBy(bodyId)}
            aria-invalid={!!errors.body || undefined}
            autoFocus={!editing && !hasTitle}
            rows={isNutshell || isReminder ? 3 : 8}
          />
        </FormField>

        {(form.open.date || isReminder) && (
          <div className={styles.embedRow}>
            <div className={styles.grow}>
              <DateInput value={form.dateText} onChange={(t) => set({ dateText: t })}
                error={errors.eventDate} label={isReminder ? 'Reminder date' : 'Date'}
                autoFocus={form.open.date && !form.dateText && !isReminder} />
            </div>
            {!isReminder && <IconButton icon={X} label="Remove date" size="sm" className={styles.embedRemove} onClick={() => toggle('date')} />}
          </div>
        )}

        {form.open.location && (
          <div className={styles.embedRow}>
            <MapPin size={16} className={styles.embedIcon} aria-hidden="true" />
            <div className={styles.grow}>
              <FormField id={locationId} label="Location" hideLabel error={errors.location}>
                <input
                  id={locationId}
                  className={inputClass(errors.location)}
                  placeholder="Where? e.g. Dubai, Al Quoz"
                  value={form.location}
                  onChange={(e) => set({ location: e.target.value })}
                  aria-describedby={describedBy(locationId)}
                  maxLength={NOTE_LIMITS.location + 20}
                  autoFocus={!form.location}
                />
              </FormField>
            </div>
            <IconButton icon={X} label="Remove location" size="sm" className={styles.embedRemove} onClick={() => toggle('location')} />
          </div>
        )}

        {form.open.link && (
          <LinksInput value={form.links} onChange={(links) => set({ links })} onRemoveAll={() => toggle('link')} error={errors.links} />
        )}

        <TagInput value={form.tags} onChange={(tags) => set({ tags })} error={errors.tags} />

        <EmbedToolbar open={{ ...form.open, date: form.open.date || isReminder }} onToggle={toggle} dateLocked={isReminder} />

        {errors.clientId && <p className={ui.error}>{errors.clientId}</p>}

        <div className={styles.editorFooter}>
          <span className={styles.shortcut}>Ctrl + Enter to save · Esc to close</span>
          <Button variant="ghost" onClick={requestClose}>Cancel</Button>
          <Button type="submit" variant="primary" loading={save.isPending}>
            {editing ? 'Save changes' : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  );
}
