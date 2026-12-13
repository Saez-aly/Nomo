// [NOMO-UI] Desktop dashboard, top right: "Search anything…".
// Hidden on mobile (MobileNav has its own Search). Profile is in the sidebar.
// [NOMO-CHANGEPOINT] Phase 10: global search. Until then Enter opens Notes search.
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import styles from './DesktopSearch.module.css';

export default function DesktopSearch() {
  const [text, setText] = useState('');
  const navigate = useNavigate();

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = text.trim();
    navigate(q ? `/notes?search=${encodeURIComponent(q)}` : '/notes', { state: { focusSearch: true } });
  }

  return (
    <form className={styles.search} role="search" onSubmit={submit}>
      <Search size={16} className={styles.searchIcon} aria-hidden="true" />
      <input
        type="search"
        className={styles.searchInput}
        placeholder="Search anything…"
        aria-label="Search"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
    </form>
  );
}
