// A record's picture: a web link (D-011 pick 1), always labelled with its site
// (spec 07: outside images must be labelled; never shown as her own photo), or
// the user's own picture "/api/images/<id>" (D-013), which has no site label.
// [NOMO-SECURITY] Only http/https links reach here (the server checks). The image
// is loaded with no referrer, so the other site never learns which page asked.
// [NOMO-OFFLINE] Phase 11: outside images are not cached; the placeholder shows offline.
// [NOMO-TODO] Phase 3C: thumbnails for own pictures (lists load the full picture today).
import { useState } from 'react';
import { isOwnImage } from '../../data/images';
import { ImageOff, Globe, type LucideIcon } from 'lucide-react';
import styles from './records.module.css';

/** "img.example.com" from a link; '' if it isn't one. */
export function linkHost(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

interface Props {
  url: string;
  /** thumb = list row, tile = favorites grid, hero = record page, preview = editor. */
  variant: 'thumb' | 'tile' | 'hero' | 'preview';
  /** Shown when there is no picture (or it fails to load). */
  icon: LucideIcon;
  /** Show "Image from site.com" under the picture. */
  showSource?: boolean;
}

const variantClass = { thumb: styles.imageThumb, tile: styles.imageTile, hero: styles.imageHero, preview: styles.imagePreview };

export default function RecordImage({ url, variant, icon: Icon, showSource = false }: Props) {
  const [failedUrl, setFailedUrl] = useState('');
  const failed = !!url && failedUrl === url;
  const box = `${styles.imageBox} ${variantClass[variant]}`;
  const iconSize = variant === 'thumb' ? 24 : 40;
  const own = isOwnImage(url);
  const labelled = showSource && !own;

  if (!url || failed) {
    return (
      <div>
        <div className={box} aria-hidden={!failed || undefined}>
          {failed ? <ImageOff size={iconSize} strokeWidth={1.25} aria-label="Image couldn't load" /> : <Icon size={iconSize} strokeWidth={1.25} />}
        </div>
      </div>
    );
  }
  return (
    <figure style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div className={box}>
        {/* Decorative in lists (the name is next to it); described on the record page. */}
        <img src={url} alt={!showSource ? '' : own ? 'Your picture' : `Picture from ${linkHost(url)}`} loading="lazy"
          referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} />
      </div>
      {labelled && (
        <figcaption className={styles.imageSource}><Globe size={12} aria-hidden="true" />Image from {linkHost(url)}</figcaption>
      )}
    </figure>
  );
}
