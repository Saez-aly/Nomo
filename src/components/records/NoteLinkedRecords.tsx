// On the note page: foods and favorites made from this note, plus "Save as food"
// and "Add to favorites" (spec 15: the user approves; Nomo makes the record and
// links it to the original note, which is never changed).
// [NOMO-CHANGEPOINT] Phase 5: "Save as gift idea". Phase 12: Smart Capture suggests these.
import { Link } from 'react-router-dom';
import { Heart, Utensils } from 'lucide-react';
import { useNoteLinks } from '../../hooks/useLinks';
import { FAVORITE_CATEGORIES, getChoice } from '../../config/nomo';
import styles from './records.module.css';
import notes from '../notes/notes.module.css';
import ui from '../ui/ui.module.css';

export default function NoteLinkedRecords({ noteId }: { noteId: string }) {
  const { data } = useNoteLinks(noteId);
  const foods = data?.foods ?? [];
  const favorites = data?.favorites ?? [];
  const from = `fromNote=${encodeURIComponent(noteId)}`;

  return (
    <section className={`${notes.card} ${styles.linkedPanel}`} aria-labelledby="linked-records">
      <h2 id="linked-records" className={notes.sectionTitle}>Made from this note</h2>

      {(foods.length > 0 || favorites.length > 0) && (
        <div className={styles.linkedList}>
          {foods.map((f) => (
            <Link key={f.id} to={`/foods/${f.id}`} className={styles.linkedChip}>
              <Utensils size={13} aria-hidden="true" />{f.name}
            </Link>
          ))}
          {favorites.map((f) => {
            const Icon = getChoice(FAVORITE_CATEGORIES, f.category).icon ?? Heart;
            return (
              <Link key={f.id} to={`/favorites/${f.id}`} className={styles.linkedChip}>
                <Icon size={13} aria-hidden="true" />{f.name}
              </Link>
            );
          })}
        </div>
      )}

      <div className={styles.headerActions} style={{ justifyContent: 'flex-start' }}>
        <Link to={`/foods/new?${from}`} className={`${ui.button} ${ui.secondary} ${ui.sm}`}>
          <Utensils size={14} aria-hidden="true" /> Save as food
        </Link>
        <Link to={`/favorites/new?${from}`} className={`${ui.button} ${ui.secondary} ${ui.sm}`}>
          <Heart size={14} aria-hidden="true" /> Add to favorites
        </Link>
      </div>
    </section>
  );
}
