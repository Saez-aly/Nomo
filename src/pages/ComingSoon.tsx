// [NOMO-UI] Placeholder rendered when a route exists in the sidebar
// but its page hasn't been built yet. Remove each instance as phases complete.
import styles from './ComingSoon.module.css';

export default function ComingSoon() {
  return (
    <div className={styles.wrap}>
      <p className={styles.label}>Coming in a future phase</p>
      <p className={styles.hint}>
        This section is planned — check back as development continues.
      </p>
    </div>
  );
}
