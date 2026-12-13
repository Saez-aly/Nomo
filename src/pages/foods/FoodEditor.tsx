// /foods/new, /foods/new?fromNote=<id>, /foods/:id/edit — one editor (spec 06).
// "fromNote": the form starts with the note's title and place, and the food links
// to that note (spec 15); its text stays one tap away via the link. The note
// itself is never changed.
// [NOMO-DECISION] D-012: no description, taste, texture or tags on foods.
// Two kinds switch to a short card (other fields keep their values but are hidden):
//   "Disliked"          Food name + "Why she doesn't like it" (wins if both are ticked)
//   "Order preference"  Food name + her order as chips ("spicy", "no ice")
//   "Wants to try"      Food name + the link where she saw it (doomscrolling)
// "Cookbook" keeps the full form with its own wording: "A key to her heart"
// instead of "Preference", an "Inspo food" box, her own picture, and no
// "Why she likes it", place or outside-recipe link.
import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Unlink } from 'lucide-react';
import { useCreateFood, useFood, useUpdateFood } from '../../hooks/useFoods';
import { useLinkedNote } from '../../hooks/useLinks';
import {
  COOKBOOK_KIND, CRAVING_KIND, DISLIKED_KIND, FAVORITE_KIND, FOOD_CLASSIFICATIONS, FOOD_LIMITS, ORDER_PREFERENCE_KIND, WANTS_TO_TRY_KIND,
} from '../../config/nomo';
import { ApiError } from '../../lib/apiClient';
import { newClientId } from '../../lib/clientId';
import type { FoodInput, FoodRecord, NoteRecord } from '../../types/records';
import EditorFrame, { serverFieldErrors } from '../../components/records/EditorFrame';
import ChipPicker from '../../components/records/ChipPicker';
import ListInput from '../../components/records/ListInput';
import ImageField, { isImageValue } from '../../components/records/ImageField';
import ChipListInput from '../../components/records/ChipListInput';
import LinkedRecord from '../../components/records/LinkedRecord';
import FormField, { describedBy, inputClass } from '../../components/ui/FormField';
import IconButton from '../../components/ui/IconButton';
import StatusMessage from '../../components/ui/StatusMessage';
import notes from '../../components/notes/notes.module.css';
import styles from '../../components/records/records.module.css';
import ui from '../../components/ui/ui.module.css';

interface Form {
  name: string;
  whyLikes: string;
  whyDislikes: string;
  preferences: string;
  orderPreferences: string[];
  place: string;
  inspoFood: string;
  ingredients: string[];
  recipeSteps: string[];
  recipeSourceUrl: string;
  seenUrl: string;
  imageUrl: string;
  classifications: string[];
  sourceNoteId: string | null;
}

const emptyForm: Form = {
  name: '', whyLikes: '', whyDislikes: '', preferences: '', orderPreferences: [], place: '', inspoFood: '',
  ingredients: [], recipeSteps: [], recipeSourceUrl: '', seenUrl: '', imageUrl: '', classifications: [], sourceNoteId: null,
};

/** Which card to show: the full form, or one of the short ones. */
type Mode = 'full' | 'cookbook' | 'dislike' | 'order' | 'try';
const modeOf = (kinds: string[]): Mode =>
  kinds.includes(DISLIKED_KIND) ? 'dislike'
  : kinds.includes(ORDER_PREFERENCE_KIND) ? 'order'
  : kinds.includes(WANTS_TO_TRY_KIND) ? 'try'
  : kinds.includes(COOKBOOK_KIND) ? 'cookbook'
  : 'full';

const fromFood = (f: FoodRecord): Form => ({
  name: f.name, whyLikes: f.whyLikes, whyDislikes: f.whyDislikes, preferences: f.preferences, orderPreferences: f.orderPreferences, place: f.place,
  inspoFood: f.inspoFood, ingredients: f.ingredients, recipeSteps: f.recipeSteps, recipeSourceUrl: f.recipeSourceUrl, seenUrl: f.seenUrl, imageUrl: f.imageUrl,
  classifications: f.classifications, sourceNoteId: f.sourceNote?.id ?? null,
});

// The user reviews and edits these before saving (spec 15: approve the extraction).
const fromNote = (n: NoteRecord): Form => ({
  ...emptyForm,
  name: n.title.slice(0, FOOD_LIMITS.name),
  place: n.location.slice(0, FOOD_LIMITS.place),
  sourceNoteId: n.id,
});

/** What gets saved: used to tell whether anything changed. */
const snapshot = (f: Form | null) => f && JSON.stringify({
  ...f,
  ingredients: f.ingredients.map((x) => x.trim()).filter(Boolean),
  recipeSteps: f.recipeSteps.map((x) => x.trim()).filter(Boolean),
});

const looksLikeLink = (s: string) => !s.trim() || /^https?:\/\/\S+$/i.test(s.trim());

export default function FoodEditor() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fromNoteId = editing ? undefined : params.get('fromNote') || undefined;

  const existing = useFood(id);
  const note = useLinkedNote(fromNoteId);
  const create = useCreateFood();
  const update = useUpdateFood(id ?? '');
  const save = editing ? update : create;

  const [form, setForm] = useState<Form | null>(null);
  const [initial, setInitial] = useState<string | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  // [NOMO-OFFLINE] Phase 11: clientId doubles as the sync-queue mutation id.
  const clientId = useRef(newClientId());
  const ids = { name: useId(), whyLikes: useId(), whyDislikes: useId(), preferences: useId(), place: useId(), inspoFood: useId(), source: useId(), seen: useId() };

  // Start the form once its data is ready.
  useEffect(() => {
    if (form) return;
    let start: Form | null = null;
    if (editing) { if (existing.data) start = fromFood(existing.data); }
    else if (fromNoteId) {
      if (note.data) start = fromNote(note.data);
      else if (note.isError) start = emptyForm; // note gone: plain new food
    } else start = emptyForm;
    if (start) { setForm(start); setInitial(snapshot(start)); }
  }, [form, editing, existing.data, fromNoteId, note.data, note.isError]);

  if (editing && existing.isLoading) return <div className={notes.page}><StatusMessage kind="loading" title="Loading food…" /></div>;
  if (editing && existing.isError) {
    const gone = existing.error instanceof ApiError && existing.error.status === 404;
    return (
      <div className={notes.page}>
        <StatusMessage kind="error" title={gone ? "This food doesn't exist or was deleted" : "Couldn't load this food"}
          hint={gone ? undefined : existing.error.message} onRetry={gone ? undefined : () => existing.refetch()} />
      </div>
    );
  }
  if (!form) return <div className={notes.page}><StatusMessage kind="loading" title="Loading note…" /></div>;

  const errors: Record<string, string | undefined> = { ...serverFieldErrors(save.error), ...localErrors };
  const set = (patch: Partial<Form>) => {
    setForm((f) => (f ? { ...f, ...patch } : f));
    if (Object.keys(localErrors).length) setLocalErrors({});
  };

  function submit() {
    if (!form) return;
    const f = form;
    const m = modeOf(f.classifications);
    const local: Record<string, string> = {};
    if (!f.name.trim()) local.name = 'Please add the food name.';
    const long = m === 'full' || m === 'cookbook';
    if (long && !isImageValue(f.imageUrl)) local.imageUrl = 'Image link must start with http:// or https://.';
    if (m === 'full' && !looksLikeLink(f.recipeSourceUrl)) local.recipeSourceUrl = "That doesn't look like a web link. It should start with http:// or https://.";
    if (m === 'try' && !looksLikeLink(f.seenUrl)) local.seenUrl = "That doesn't look like a web link. It should start with http:// or https://.";
    setLocalErrors(local);
    if (Object.keys(local).length) return;

    // A short card sends only what it shows, so a hidden field can never block the save.
    const base = { name: f.name, classifications: f.classifications, sourceNoteId: f.sourceNoteId };
    const input: FoodInput =
      m === 'dislike' ? { ...base, whyDislikes: f.whyDislikes }
      : m === 'order' ? { ...base, orderPreferences: f.orderPreferences }
      : m === 'try' ? { ...base, seenUrl: f.seenUrl.trim() }
      : {
        ...base, whyDislikes: f.whyDislikes, preferences: f.preferences,
        orderPreferences: f.orderPreferences, inspoFood: f.inspoFood,
        ingredients: f.ingredients, recipeSteps: f.recipeSteps, imageUrl: f.imageUrl.trim(),
        // Cookbook hides "Why she likes it", the place and the outside-recipe link, so it leaves saved ones alone.
        ...(m === 'full' ? { whyLikes: f.whyLikes, place: f.place, recipeSourceUrl: f.recipeSourceUrl.trim() } : {}),
      };
    if (!editing) input.clientId = clientId.current;

    save.mutate(input, {
      onSuccess: (food) => {
        setInitial(snapshot(f));
        navigate(`/foods/${food.id}`, { replace: true, state: { saved: true } });
      },
    });
  }

  const text = (key: 'name' | 'place' | 'inspoFood', label: string, placeholder: string, max: number) => (
    <FormField id={ids[key]} label={label} error={errors[key]}>
      <input id={ids[key]} className={inputClass(errors[key])} placeholder={placeholder} value={form[key]}
        onChange={(e) => set({ [key]: e.target.value } as Partial<Form>)}
        aria-describedby={describedBy(ids[key])} aria-invalid={!!errors[key] || undefined}
        maxLength={max + 20} autoFocus={key === 'name' && !editing} />
    </FormField>
  );
  const area = (key: 'whyLikes' | 'whyDislikes' | 'preferences', label: string, placeholder: string, max: number) => (
    <FormField id={ids[key]} label={label} error={errors[key]}
      count={form[key].length > max * 0.8 ? { used: form[key].length, max } : undefined}>
      <textarea id={ids[key]} className={inputClass(errors[key])} placeholder={placeholder} value={form[key]} rows={3}
        onChange={(e) => set({ [key]: e.target.value } as Partial<Form>)}
        aria-describedby={describedBy(ids[key])} aria-invalid={!!errors[key] || undefined} />
    </FormField>
  );

  const banner = form.sourceNoteId ? (
    <div className={`${notes.banner} ${styles.fromBanner}`}>
      <LinkedRecord kind="note" link={{ id: form.sourceNoteId, label: note.data?.displayTitle ?? existing.data?.sourceNote?.label ?? '' }} />
      <IconButton icon={Unlink} label="Unlink from the note" size="sm" onClick={() => set({ sourceNoteId: null })} />
    </div>
  ) : null;

  const mode = modeOf(form.classifications);
  const kindPicker = (
    // One kind at a time (tap it again to clear); still saved as a list.
    <ChipPicker legend="Kind" clearable options={FOOD_CLASSIFICATIONS} value={form.classifications[0] ?? ''}
      onChange={(k) => set({ classifications: k ? [k] : [] })} error={errors.classifications} />
  );
  const linkError = (errors.sourceNoteId || errors.clientId) && <p className={ui.error} role="alert">{errors.sourceNoteId ?? errors.clientId}</p>;
  const card = {
    full:    { heading: editing ? 'Edit food' : 'New food',               save: 'Save food',    namePh: 'e.g. Papaitan' },
    cookbook:{ heading: editing ? 'Edit recipe' : 'Make a recipe',        save: 'Save food',    namePh: 'Ask her for food name' },
    order:   { heading: editing ? 'Edit her order' : 'Her order',         save: 'Save order',   namePh: 'e.g. Chickenjoy' },
    try:     { heading: editing ? 'Edit wants to try' : 'She wants to try', save: 'Save food', namePh: 'e.g. Cloud bread' },
    dislike: { heading: editing ? 'Edit dislike' : 'She doesn’t like it', save: 'Save dislike', namePh: 'e.g. Nougat' },
  }[mode];

  return (
    <EditorFrame
      heading={mode === 'full' && !editing && form.classifications.includes(FAVORITE_KIND) ? '1 food she can eat in a lifetime' : card.heading}
      dirty={snapshot(form) !== initial}
      saving={save.isPending}
      saveError={save.error}
      onSubmit={submit}
      fallback={editing ? `/foods/${id}` : '/foods'}
      submitLabel={editing ? 'Save changes' : card.save}
      banner={banner}
      cardClassName={mode === 'dislike' || mode === 'order' || mode === 'try' ? styles.orderCard : ''}
    >
      {text('name', 'Food name', card.namePh, FOOD_LIMITS.name)}
      {kindPicker}
      {mode === 'dislike' ? (
        <>
          {area('whyDislikes', 'Why she doesn’t like it', 'e.g. too sweet, the smell', FOOD_LIMITS.whyDislikes)}
          {linkError}
        </>
      ) : mode === 'try' ? (
        <>
          <FormField id={ids.seen} label="Link" error={errors.seenUrl} hint="Foods she saw from doomscrolling">
            <input id={ids.seen} className={inputClass(errors.seenUrl)} type="url" inputMode="url" placeholder="https://"
              value={form.seenUrl} onChange={(e) => set({ seenUrl: e.target.value })}
              aria-describedby={describedBy(ids.seen)} aria-invalid={!!errors.seenUrl || undefined} maxLength={2000} />
          </FormField>
          {linkError}
        </>
      ) : mode === 'order' ? (
        <>
          <ChipListInput label="Preferences" placeholder="spicy…" value={form.orderPreferences}
            onChange={(orderPreferences) => set({ orderPreferences })}
            maxItems={FOOD_LIMITS.orderItemsMax} maxLength={FOOD_LIMITS.orderItem} error={errors.orderPreferences} />
          {linkError}
        </>
      ) : (
      <>
      {mode === 'full' && area('whyLikes', form.classifications.includes(CRAVING_KIND) ? 'y/n wants' : 'Why she likes it', 'In her words, if you can', FOOD_LIMITS.whyLikes)}
      {area('preferences', mode === 'cookbook' ? 'A key to her heart' : 'Preference', 'How she likes it', FOOD_LIMITS.preferences)}
      {mode === 'cookbook' && text('inspoFood', 'Inspo food', 'Add a similar food', FOOD_LIMITS.inspoFood)}
      {mode === 'full' && text('place', 'Restaurant or place', 'e.g. Max’s, Al Quoz', FOOD_LIMITS.place)}

      <ListInput label="Ingredients" itemName="ingredient" value={form.ingredients} onChange={(ingredients) => set({ ingredients })}
        maxItems={FOOD_LIMITS.ingredientsMax} maxLength={FOOD_LIMITS.ingredient} placeholder="2L of milk" error={errors.ingredients} />
      <ListInput label="Recipe steps" itemName="step" numbered value={form.recipeSteps} onChange={(recipeSteps) => set({ recipeSteps })}
        maxItems={FOOD_LIMITS.stepsMax} maxLength={FOOD_LIMITS.step} placeholder="What to do" error={errors.recipeSteps} />
      {/* [NOMO-TODO] Phase 12 (spec 06.2): "Find a recipe online" — compare results, pick one, edit, save. */}
      {mode === 'full' && (
      <FormField id={ids.source} label="Recipe from a website (optional)" error={errors.recipeSourceUrl}
        hint="Marked as an outside recipe on the food page.">
        <input id={ids.source} className={inputClass(errors.recipeSourceUrl)} type="url" inputMode="url" placeholder="https://"
          value={form.recipeSourceUrl} onChange={(e) => set({ recipeSourceUrl: e.target.value })}
          aria-describedby={describedBy(ids.source)} aria-invalid={!!errors.recipeSourceUrl || undefined} maxLength={2000} />
      </FormField>
      )}

      {/* Cookbook: her own photo of the finished dish (D-013). Other kinds: picture by web link. */}
      <ImageField value={form.imageUrl} onChange={(imageUrl) => set({ imageUrl })} error={errors.imageUrl}
        {...(mode === 'cookbook' ? { upload: true, label: 'Add your picture', hint: 'After completing the recipe, place your image here.' } : {})} />
      {linkError}
      </>
      )}
    </EditorFrame>
  );
}
