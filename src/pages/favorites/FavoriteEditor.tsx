// /favorites/new, /favorites/:id/edit — one editor (spec 07). Starting points:
//   ?fromNote=<id>  form starts with the note's words; links to the note (spec 15)
//   ?fromFood=<id>  "Add to favorites" from a food; links to the food (spec 15)
//   ?category=<key> starts in that category
// The note or food itself is never changed.
import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Unlink } from 'lucide-react';
import { useCreateFavorite, useFavorite, useUpdateFavorite } from '../../hooks/useFavorites';
import { useLinkedFood, useLinkedNote } from '../../hooks/useLinks';
import { FAVORITE_CATEGORIES, FAVORITE_LIMITS } from '../../config/nomo';
import { ApiError } from '../../lib/apiClient';
import { newClientId } from '../../lib/clientId';
import type { FavoriteInput, FavoriteRecord, FoodRecord, NoteRecord } from '../../types/records';
import EditorFrame, { serverFieldErrors } from '../../components/records/EditorFrame';
import ChipPicker from '../../components/records/ChipPicker';
import ImageField, { isImageValue } from '../../components/records/ImageField';
import LinkedRecord from '../../components/records/LinkedRecord';
import TagInput from '../../components/notes/TagInput';
import FormField, { describedBy, inputClass } from '../../components/ui/FormField';
import IconButton from '../../components/ui/IconButton';
import StatusMessage from '../../components/ui/StatusMessage';
import notes from '../../components/notes/notes.module.css';
import styles from '../../components/records/records.module.css';
import ui from '../../components/ui/ui.module.css';

interface Form {
  name: string;
  category: string;
  description: string;
  whyLikes: string;
  preferences: string;
  dislikes: string;
  imageUrl: string;
  tags: string[];
  sourceNoteId: string | null;
  foodId: string | null;
}

const isCategory = (k: string | null): k is string => !!k && FAVORITE_CATEGORIES.some((c) => c.key === k);

const emptyForm = (category = ''): Form => ({
  name: '', category, description: '', whyLikes: '', preferences: '', dislikes: '', imageUrl: '', tags: [],
  sourceNoteId: null, foodId: null,
});

const fromFavorite = (f: FavoriteRecord): Form => ({
  name: f.name, category: f.category, description: f.description, whyLikes: f.whyLikes, preferences: f.preferences,
  dislikes: f.dislikes, imageUrl: f.imageUrl, tags: f.tags, sourceNoteId: f.sourceNote?.id ?? null, foodId: f.food?.id ?? null,
});

const fromNote = (n: NoteRecord, category: string): Form => ({
  ...emptyForm(category),
  name: n.title.slice(0, FAVORITE_LIMITS.name),
  description: n.body.slice(0, FAVORITE_LIMITS.description),
  tags: n.tags,
  sourceNoteId: n.id,
});

// Food → Favorite: the favorite links to the food; the food keeps its own details.
const fromFood = (f: FoodRecord): Form => ({
  ...emptyForm('food'),
  name: f.name,
  whyLikes: f.whyLikes.slice(0, FAVORITE_LIMITS.whyLikes),
  preferences: f.preferences.slice(0, FAVORITE_LIMITS.preferences),
  imageUrl: f.imageUrl,
  foodId: f.id,
});

const snapshot = (f: Form | null) => f && JSON.stringify(f);

export default function FavoriteEditor() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fromNoteId = editing ? undefined : params.get('fromNote') || undefined;
  const fromFoodId = editing || fromNoteId ? undefined : params.get('fromFood') || undefined;
  const startCategory = isCategory(params.get('category')) ? (params.get('category') as string) : '';

  const existing = useFavorite(id);
  const note = useLinkedNote(fromNoteId);
  const food = useLinkedFood(fromFoodId);
  const create = useCreateFavorite();
  const update = useUpdateFavorite(id ?? '');
  const save = editing ? update : create;

  const [form, setForm] = useState<Form | null>(null);
  const [initial, setInitial] = useState<string | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  // [NOMO-OFFLINE] Phase 11: clientId doubles as the sync-queue mutation id.
  const clientId = useRef(newClientId());
  const ids = { name: useId(), description: useId(), whyLikes: useId(), preferences: useId(), dislikes: useId() };

  useEffect(() => {
    if (form) return;
    let start: Form | null = null;
    if (editing) { if (existing.data) start = fromFavorite(existing.data); }
    else if (fromNoteId) {
      if (note.data) start = fromNote(note.data, startCategory);
      else if (note.isError) start = emptyForm(startCategory); // note gone: plain new favorite
    } else if (fromFoodId) {
      if (food.data) start = fromFood(food.data);
      else if (food.isError) start = emptyForm('food');
    } else start = emptyForm(startCategory);
    if (start) { setForm(start); setInitial(snapshot(start)); }
  }, [form, editing, existing.data, fromNoteId, note.data, note.isError, fromFoodId, food.data, food.isError, startCategory]);

  if (editing && existing.isLoading) return <div className={notes.page}><StatusMessage kind="loading" title="Loading favorite…" /></div>;
  if (editing && existing.isError) {
    const gone = existing.error instanceof ApiError && existing.error.status === 404;
    return (
      <div className={notes.page}>
        <StatusMessage kind="error" title={gone ? "This favorite doesn't exist or was deleted" : "Couldn't load this favorite"}
          hint={gone ? undefined : existing.error.message} onRetry={gone ? undefined : () => existing.refetch()} />
      </div>
    );
  }
  if (!form) return <div className={notes.page}><StatusMessage kind="loading" title="Loading…" /></div>;

  const errors: Record<string, string | undefined> = { ...serverFieldErrors(save.error), ...localErrors };
  const set = (patch: Partial<Form>) => {
    setForm((f) => (f ? { ...f, ...patch } : f));
    if (Object.keys(localErrors).length) setLocalErrors({});
  };

  function submit() {
    if (!form) return;
    const f = form;
    const local: Record<string, string> = {};
    if (!f.name.trim()) local.name = 'Please add a name.';
    if (!f.category) local.category = 'Choose a category.';
    if (!isImageValue(f.imageUrl)) local.imageUrl = 'Image link must start with http:// or https://.';
    setLocalErrors(local);
    if (Object.keys(local).length) return;

    const input: FavoriteInput = {
      name: f.name, category: f.category, description: f.description, whyLikes: f.whyLikes,
      preferences: f.preferences, dislikes: f.dislikes, imageUrl: f.imageUrl.trim(), tags: f.tags,
      sourceNoteId: f.sourceNoteId, foodId: f.foodId,
    };
    if (!editing) input.clientId = clientId.current;

    save.mutate(input, {
      onSuccess: (fav) => {
        setInitial(snapshot(f));
        navigate(`/favorites/${fav.id}`, { replace: true, state: { saved: true } });
      },
    });
  }

  const area = (key: 'description' | 'whyLikes' | 'preferences' | 'dislikes', label: string, placeholder: string, max: number) => (
    <FormField id={ids[key]} label={label} error={errors[key]}
      count={form[key].length > max * 0.8 ? { used: form[key].length, max } : undefined}>
      <textarea id={ids[key]} className={inputClass(errors[key])} placeholder={placeholder} value={form[key]} rows={3}
        onChange={(e) => set({ [key]: e.target.value } as Partial<Form>)}
        aria-describedby={describedBy(ids[key])} aria-invalid={!!errors[key] || undefined} />
    </FormField>
  );

  const links = (form.sourceNoteId || form.foodId) ? (
    <div className={`${notes.banner} ${styles.fromBanner}`} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
      {form.sourceNoteId && (
        <div className={notes.topBarGroup} style={{ justifyContent: 'space-between' }}>
          <LinkedRecord kind="note" link={{ id: form.sourceNoteId, label: note.data?.displayTitle ?? existing.data?.sourceNote?.label ?? '' }} />
          <IconButton icon={Unlink} label="Unlink from the note" size="sm" onClick={() => set({ sourceNoteId: null })} />
        </div>
      )}
      {form.foodId && (
        <div className={notes.topBarGroup} style={{ justifyContent: 'space-between' }}>
          <LinkedRecord kind="food" link={{ id: form.foodId, label: food.data?.name ?? existing.data?.food?.label ?? '' }} />
          <IconButton icon={Unlink} label="Unlink from the food" size="sm" onClick={() => set({ foodId: null })} />
        </div>
      )}
    </div>
  ) : null;

  return (
    <EditorFrame
      heading={editing ? 'Edit favorite' : 'New favorite'}
      dirty={snapshot(form) !== initial}
      saving={save.isPending}
      saveError={save.error}
      onSubmit={submit}
      fallback={editing ? `/favorites/${id}` : '/favorites'}
      submitLabel={editing ? 'Save changes' : 'Save favorite'}
      banner={links}
    >
      <FormField id={ids.name} label="Name" error={errors.name}>
        <input id={ids.name} className={inputClass(errors.name)} placeholder="e.g. Pink peonies" value={form.name}
          onChange={(e) => set({ name: e.target.value })} aria-describedby={describedBy(ids.name)}
          aria-invalid={!!errors.name || undefined} maxLength={FAVORITE_LIMITS.name + 20} autoFocus={!editing} />
      </FormField>
      <ChipPicker legend="Category" options={FAVORITE_CATEGORIES} value={form.category}
        onChange={(category) => set({ category })} error={errors.category} />
      {area('description', 'Description', 'What is it?', FAVORITE_LIMITS.description)}
      {area('whyLikes', 'Why she likes it', 'In her words, if you can', FAVORITE_LIMITS.whyLikes)}
      <div className={styles.fieldGrid}>
        {area('preferences', 'Specific preferences', 'e.g. pale pink, never red', FAVORITE_LIMITS.preferences)}
        {area('dislikes', 'Dislikes', 'e.g. lilies — the smell', FAVORITE_LIMITS.dislikes)}
      </div>
      <ImageField value={form.imageUrl} onChange={(imageUrl) => set({ imageUrl })} error={errors.imageUrl} />
      <TagInput value={form.tags} onChange={(tags) => set({ tags })} error={errors.tags} />
      {(errors.sourceNoteId || errors.foodId || errors.clientId) && (
        <p className={ui.error} role="alert">{errors.sourceNoteId ?? errors.foodId ?? errors.clientId}</p>
      )}
    </EditorFrame>
  );
}
