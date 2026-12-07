// [NOMO-CHANGEPOINT] Phase 3: replace empty state with real data.
// Hook to add: useQuery(['notes','recent'], fetchRecentNotes)
// Each row: note title + category + date + optional thumbnail.
// Spec 05.1: do NOT show the full note body here.
import { FileText } from 'lucide-react';
import styles from './widgets.module.css';

export default function RecentNotes() {
  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <FileText size={15} className={styles.panelIcon} aria-hidden="true" />
          Recent Notes
        </h2>
      </div>

      {/* [NOMO-CHANGEPOINT] Phase 3: map over real notes here */}
      <div className={styles.empty}>
        <FileText size={38} className={styles.emptyIcon} aria-hidden="true" />
        <p className={styles.emptyText}>No notes yet</p>
        <p className={styles.emptyHint}>Notes you create will appear here</p>
      </div>
    </div>
  );
}
