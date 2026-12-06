import Message from './Message';

// [NOMO-UI] Root app component. Will be replaced by <AppShell /> in Phase 2.
//
// [NOMO-TODO] BUG — this file's default export is `Message`, not `App`.
//   main.tsx does `import App from './App'`, so `Message` is what renders.
//   App below is dead code. Fix pending product-owner approval.
function App() {
  return (
    <div>
      <Message />
    </div>
  );
}

export default Message;