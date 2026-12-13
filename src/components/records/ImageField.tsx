// A record's picture, with a live preview.
//   default  picture by web link (D-011 pick 1)
//   upload   "Add your picture": a small image button opens the phone's photos or
//            camera; the photo is shrunk and saved as the user's own (D-013)
// [NOMO-CHANGEPOINT] Phase 12: optional image search fills the link (labelled as outside).
import { useId, useRef, type ReactNode } from 'react';
import { ImageIcon, ImagePlus, LoaderCircle, X } from 'lucide-react';
import FormField, { describedBy, inputClass } from '../ui/FormField';
import IconButton from '../ui/IconButton';
import RecordImage, { linkHost } from './RecordImage';
import { isOwnImage } from '../../data/images';
import { useUploadImage } from '../../hooks/useImages';
import styles from './records.module.css';
import ui from '../ui/ui.module.css';

interface Props {
  value: string;
  onChange: (url: string) => void;
  error?: string;
  /** Wording for a specific card (Cookbook: "Add your picture"). */
  label?: string;
  hint?: string;
  /** Pick the user's own photo instead of typing a link. */
  upload?: boolean;
}

const DEFAULT_HINT = 'Paste an image address (https://…). It is shown as an outside picture, with its site.';

/** A saved own picture or an http/https link; '' is fine (no picture). */
export const isImageValue = (s: string) => !s.trim() || isOwnImage(s) || /^https?:\/\/\S+$/i.test(s.trim());

export default function ImageField({ value, onChange, error, label = 'Picture link', hint = DEFAULT_HINT, upload = false }: Props) {
  const id = useId();
  const url = value.trim();
  const showPreview = isOwnImage(url) || (/^https?:\/\//i.test(url) && !!linkHost(url));
  const preview = showPreview && <RecordImage url={url} variant="preview" icon={ImageIcon} showSource />;

  if (upload) return <UploadField id={id} url={url} onChange={onChange} error={error} label={label} hint={hint} preview={preview} />;

  return (
    <div className={styles.imageField}>
      <div className={styles.imageFieldInput}>
        <FormField id={id} label={label} error={error} hint={hint}>
          <input
            id={id}
            className={inputClass(error)}
            type="url"
            inputMode="url"
            placeholder="https://"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-describedby={describedBy(id)}
            aria-invalid={!!error || undefined}
            maxLength={2000}
          />
        </FormField>
      </div>
      {preview}
    </div>
  );
}

interface UploadProps {
  id: string; url: string; onChange: (url: string) => void; error?: string; label: string; hint: string;
  preview: ReactNode;
}

function UploadField({ id, url, onChange, error, label, hint, preview }: UploadProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const send = useUploadImage();
  const busy = send.isPending;
  const shownError = error ?? send.error?.message;
  const action = url ? 'Change your picture' : 'Choose your picture';

  const pick = (file: File | undefined) => {
    if (!file) return;
    send.mutate(file, { onSuccess: (pic) => onChange(pic.url) });
  };

  return (
    <div className={styles.imageField}>
      <div className={styles.imageFieldInput}>
        <FormField id={id} label={label} error={shownError} hint={busy ? 'Adding your picture…' : hint}>
          <div className={styles.uploadRow}>
            <button id={id} type="button" className={styles.uploadButton} disabled={busy}
              onClick={() => fileRef.current?.click()} aria-label={action} title={action}
              aria-describedby={describedBy(id)} aria-invalid={!!shownError || undefined}>
              {busy
                ? <LoaderCircle size={22} className={ui.spin} aria-hidden="true" />
                : <ImagePlus size={22} aria-hidden="true" />}
            </button>
            {url && !busy && <IconButton icon={X} label="Remove picture" size="sm" onClick={() => onChange('')} />}
          </div>
          {/* [NOMO-SECURITY] Only pictures can be picked; the server checks the bytes again. */}
          <input ref={fileRef} type="file" accept="image/*" hidden tabIndex={-1}
            onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
        </FormField>
      </div>
      {preview}
    </div>
  );
}
