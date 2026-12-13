// Shared editor frame for Foods and Favorites — same behaviour as the Notes editor:
// X or Esc closes (asks first if something changed), Ctrl/Cmd+Enter saves, the tab
// warns before closing with unsaved changes, "Saved" only after the server confirms.
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { ApiError } from '../../lib/apiClient';
import IconButton from '../ui/IconButton';
import Button from '../ui/Button';
import SaveStatus from '../ui/SaveStatus';
import notes from '../notes/notes.module.css';

interface Props {
  heading: string;
  dirty: boolean;
  saving: boolean;
  saveError: Error | null;
  onSubmit: () => void;
  /** Where X goes when the page was opened directly (no in-app history). */
  fallback: string;
  submitLabel: string;
  /** Shown above the form, e.g. "Made from the note …". */
  banner?: ReactNode;
  /** Extra class for the form card (e.g. the short "her order" card). */
  cardClassName?: string;
  children: ReactNode;
}

/** Per-field messages from the server (400), merged under the inputs. */
export function serverFieldErrors(err: Error | null): Record<string, string> {
  return err instanceof ApiError && err.fields ? err.fields : {};
}

export default function EditorFrame({
  heading, dirty, saving, saveError, onSubmit, fallback, submitLabel, banner, cardClassName = '', children,
}: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const leave = () => (location.key !== 'default' ? navigate(-1) : navigate(fallback, { replace: true }));
  const requestClose = () => (dirty && !saving ? setConfirmDiscard(true) : leave());

  const hasFieldErrors = Object.keys(serverFieldErrors(saveError)).length > 0;
  const generalError = saveError && !hasFieldErrors ? saveError.message : undefined;

  function submit(e?: FormEvent) {
    e?.preventDefault();
    if (!saving) onSubmit();
  }

  return (
    <div className={notes.page}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !confirmDiscard) { e.preventDefault(); requestClose(); }
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); }
      }}>
      <div className={notes.topBar}>
        <h1 className={notes.sectionTitle}>{heading}</h1>
        <div className={notes.topBarGroup}>
          <SaveStatus state={saving ? 'saving' : saveError ? 'error' : 'idle'} />
          <IconButton icon={X} label="Close" onClick={requestClose} />
        </div>
      </div>

      {confirmDiscard && (
        <div className={notes.banner} role="alertdialog" aria-label="Discard changes?">
          <span>Discard your changes?</span>
          <span className={notes.bannerActions}>
            <Button size="sm" onClick={() => setConfirmDiscard(false)} autoFocus>Keep editing</Button>
            <Button size="sm" variant="danger" onClick={leave}>Discard</Button>
          </span>
        </div>
      )}

      {generalError && (
        <div className={`${notes.banner} ${notes.bannerError}`} role="alert">
          <span>Not saved: {generalError}</span>
          <Button size="sm" onClick={() => submit()}>Try again</Button>
        </div>
      )}

      {banner}

      <form className={`${notes.card} ${notes.editor} ${cardClassName}`} onSubmit={submit} noValidate>
        {children}
        <div className={notes.editorFooter}>
          <span className={notes.shortcut}>Ctrl + Enter to save · Esc to close</span>
          <Button variant="ghost" onClick={requestClose}>Cancel</Button>
          <Button type="submit" variant="primary" loading={saving}>{submitLabel}</Button>
        </div>
      </form>
    </div>
  );
}
