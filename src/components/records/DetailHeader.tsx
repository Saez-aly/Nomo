// Top bar of a Food / Favorite page: ← Back, "Saved ✓", Edit, Delete (with confirm).
// Same behaviour as the note page.
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import IconButton from '../ui/IconButton';
import Button from '../ui/Button';
import SaveStatus from '../ui/SaveStatus';
import notes from '../notes/notes.module.css';
import ui from '../ui/ui.module.css';

interface Props {
  /** List page, used when the page was opened directly. */
  backTo: string;
  backLabel: string;
  /** Omit while the record is loading or missing: only Back shows. */
  record?: {
    editTo: string;
    deleteQuestion: string;
    deleting: boolean;
    deleteError: Error | null;
    onDelete: () => void;
    /** Extra buttons, e.g. "Add to favorites". */
    extra?: ReactNode;
  };
}

export default function DetailHeader({ backTo, backLabel, record }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [confirmDelete, setConfirmDelete] = useState(false);

  // "Saved ✓" after coming back from the editor; fades after a few seconds.
  const [justSaved, setJustSaved] = useState(!!(location.state as { saved?: boolean } | null)?.saved);
  useEffect(() => {
    if (!justSaved) return;
    const t = setTimeout(() => setJustSaved(false), 3000);
    return () => clearTimeout(t);
  }, [justSaved]);

  const back = () => (location.key !== 'default' ? navigate(-1) : navigate(backTo));

  return (
    <>
      <div className={notes.topBar}>
        <IconButton icon={ArrowLeft} label={backLabel} onClick={back} />
        {record && (
          <div className={notes.topBarGroup}>
            <SaveStatus state={justSaved ? 'saved' : 'idle'} />
            {record.extra}
            <Link to={record.editTo} className={`${ui.button} ${ui.secondary} ${ui.sm}`}>
              <Pencil size={14} aria-hidden="true" /> Edit
            </Link>
            <IconButton icon={Trash2} label="Delete" onClick={() => setConfirmDelete(true)} />
          </div>
        )}
      </div>

      {record && confirmDelete && (
        <div className={`${notes.banner} ${notes.bannerError}`} role="alertdialog" aria-label={record.deleteQuestion}>
          <span>{record.deleteQuestion} This can't be undone.</span>
          <span className={notes.bannerActions}>
            <Button size="sm" onClick={() => setConfirmDelete(false)} autoFocus>Cancel</Button>
            <Button size="sm" variant="danger" loading={record.deleting} onClick={record.onDelete}>Delete</Button>
          </span>
          {record.deleteError && <span role="alert">Couldn't delete: {record.deleteError.message}</span>}
        </div>
      )}
    </>
  );
}
