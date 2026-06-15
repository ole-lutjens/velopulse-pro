import express from 'express';
import cors from 'cors';
import stravaRoutes from './routes/strava.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '..', '.env') });

const app = express();
const PORT = 3001;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Platform routes
app.use('/api/strava', stravaRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`[server] API server running on http://localhost:${PORT}`);
  console.log(`[server] Strava OAuth callback: ${process.env.STRAVA_REDIRECT_URI ?? '(not configured)'}`);
});
