// [NOMO-UI] Dashboard album box: the photo strip on mobile, the large hero
// picture beside Upcoming Events on desktop. Soft empty box until a picture is set.
// [NOMO-CONFIG] Picture: DASHBOARD_IMAGES.hero in src/config/nomo.ts.
// [NOMO-CHANGEPOINT] Phase 8: show the real album cover photo here.
import { Link } from 'react-router-dom';
import { Images } from 'lucide-react';
import { DASHBOARD_IMAGES } from '../../config/nomo';
import styles from './widgets.module.css';

export default function AlbumPreview() {
  if (DASHBOARD_IMAGES.hero) {
    return (
      <Link to="/album" className={`${styles.album} ${styles.albumPhoto}`} aria-label="Album">
        <img className={styles.albumImg} src={DASHBOARD_IMAGES.hero} alt="" />
      </Link>
    );
  }
  return (
    <Link to="/album" className={styles.album} aria-label="Album — coming soon">
      <Images size={30} className={styles.albumIcon} aria-hidden="true" />
      <span className={styles.albumTitle}>Your album</span>
      <span className={styles.albumHint}>Photos and memories — coming soon</span>
    </Link>
  );
}
