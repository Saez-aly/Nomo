// [NOMO-CONFIG] Main Express entry point.
// Run with: node server/index.js  (from the project root)
// Or:       node --watch server/index.js  (auto-restart on file changes)
import express from 'express';
import cors    from 'cors';
import morgan  from 'morgan';

import { config }            from './config/index.js';
import { connectDB }         from './db/connect.js';
import { devAuthMiddleware } from './middleware/devAuth.js';
import { errorHandler }      from './middleware/errorHandler.js';
import healthRouter          from './routes/health.js';
import notesRouter           from './routes/notes.js';
import remindersRouter       from './routes/reminders.js';
import foodsRouter           from './routes/foods.js';
import favoritesRouter       from './routes/favorites.js';
import imagesRouter          from './routes/images.js';

const app = express();

// ── Global middleware ──────────────────────────────────────────────────────────

// [NOMO-CONFIG] CORS: allow requests from the Vite dev server.
// [NOMO-CHANGEPOINT] Phase 14: set origin to your production domain.
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));

// Parse JSON request bodies.
app.use(express.json());

// HTTP request logging. 'dev' format is colourful and readable in the terminal.
app.use(morgan('dev'));

// [NOMO-CHANGEPOINT] Phase 13: replace devAuthMiddleware with real
// JWT / session middleware. Keep this line — just swap the function.
app.use(devAuthMiddleware);

// ── Routes ────────────────────────────────────────────────────────────────────

app.use('/api/health', healthRouter);
app.use('/api/notes',  notesRouter);   // Phase 3
app.use('/api/reminders', remindersRouter); // D-010: separate from notes
app.use('/api/foods',     foodsRouter);     // Phase 4
app.use('/api/favorites', favoritesRouter); // Phase 4
app.use('/api/images',    imagesRouter);    // D-013: own pictures (raw bytes, not JSON)

// [NOMO-CHANGEPOINT] Register new route modules below as phases are completed.
// Example (Phase 5):  app.use('/api/gifts', giftsRouter);

// ── Error handler (must be registered last) ───────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
connectDB()
  .then(() => {
    app.listen(config.port, () => {
      console.log(`\n🟢 Nomo server → http://localhost:${config.port}`);
      console.log(`   Auth mode : ${config.authMode}`);
      console.log(`   Node env  : ${config.nodeEnv}\n`);
    });
  })
  .catch((err) => {
    console.error('✗ Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });