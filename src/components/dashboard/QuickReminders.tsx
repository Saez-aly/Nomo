// [NOMO-CHANGEPOINT] Phase 6: replace empty state with real reminders.
// Hook to add: useQuery(['reminders','upcoming'], fetchUpcomingReminders)
// Spec 05.3: reminders come from Calendar records — do NOT build a separate system.
// Each row: checkbox + label + source record link.
import { Bell } from 'lucide-react';
import styles from './widgets.module.css';

export default function QuickReminders() {
  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          <Bell size={15} className={styles.panelIcon} aria-hidden="true" />
          Quick Reminders
        </h2>
      </div>

      {/* [NOMO-CHANGEPOINT] Phase 6: map over real reminders here */}
      <div className={styles.empty}>
        <Bell size={34} className={styles.emptyIcon} aria-hidden="true" />
        <p className={styles.emptyText}>No reminders</p>
        <p className={styles.emptyHint}>Your upcoming reminders will appear here</p>
      </div>
    </div>
  );
}
