import { Routes, Route } from 'react-router-dom';
import StatusPage from './pages/StatusPage';

// [NOMO-UI] Temporary app shell. Will be replaced by <AppShell /> in Phase 2.
// [NOMO-CHANGEPOINT] Add routes here as each phase is completed. Example:
//   Phase 2:  <Route path="/"         element={<Dashboard />} />
//   Phase 3:  <Route path="/notes"    element={<Notes />} />
//   Phase 4:  <Route path="/foods"    element={<Foods />} />
function App() {
  return (
    <Routes>
      <Route path="/" element={<StatusPage />} />
    </Routes>
  );
}

// [NOMO-TODO] BUG FIXED — was incorrectly exporting Message instead of App.
// App.tsx now correctly exports App. Flagged in Session 1; approved Session 2.
export default App;