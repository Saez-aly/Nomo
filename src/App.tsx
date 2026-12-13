import { Routes, Route, useParams } from 'react-router-dom';
import AppShell    from './components/layout/AppShell';
import Dashboard   from './pages/Dashboard';
import ComingSoon  from './pages/ComingSoon';
import NotesList   from './pages/notes/NotesList';
import NoteEditor  from './pages/notes/NoteEditor';
import NoteDetail  from './pages/notes/NoteDetail';

// [NOMO-UI] AppShell wraps every page from Phase 2 onwards.
// [NOMO-CHANGEPOINT] Replace <ComingSoon /> with the real page as each phase completes.
//   Phase 4:  <Route path="/foods"     element={<Foods />}     />
//   Phase 4:  <Route path="/favorites" element={<Favorites />} />
//   Phase 5:  <Route path="/gifts"     element={<Gifts />}     />
//   Phase 6:  <Route path="/calendar"  element={<Calendar />}  />
//   Phase 7:  <Route path="/cycle"     element={<Cycle />}     />
//   Phase 8:  <Route path="/album"     element={<Album />}     />
//   Phase 8:  <Route path="/people"    element={<People />}    />

function EditRoute() {
  const { id } = useParams();
  return <NoteEditor key={id} />;
}

function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/"          element={<Dashboard />}  />
        <Route path="/notes"          element={<NotesList />}  />
        <Route path="/notes/new"      element={<NoteEditor />} />
        <Route path="/notes/:id"      element={<NoteDetail />} />
        {/* key: a fresh editor per note, so its form never shows another note's text */}
        <Route path="/notes/:id/edit" element={<EditRoute />} />
        <Route path="/foods"     element={<ComingSoon />} />
        <Route path="/favorites" element={<ComingSoon />} />
        <Route path="/gifts"     element={<ComingSoon />} />
        <Route path="/cycle"     element={<ComingSoon />} />
        <Route path="/calendar"  element={<ComingSoon />} />
        <Route path="/album"     element={<ComingSoon />} />
        <Route path="/people"    element={<ComingSoon />} />
        {/* Mobile "Me" tab. [NOMO-CHANGEPOINT] Phase 9: profile + settings page. */}
        <Route path="/me"        element={<ComingSoon />} />
        {/* Mobile ☰ → Settings. [NOMO-CHANGEPOINT] Phase 9: real settings page. */}
        <Route path="/settings"  element={<ComingSoon />} />
        <Route path="*"          element={<ComingSoon />} />
      </Routes>
    </AppShell>
  );
}

export default App;