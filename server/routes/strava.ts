import { Router, Request, Response } from 'express';
import { getTokens, setTokens, clearTokens, hasTokens, isTokenExpired } from '../lib/tokenStore.js';

const router = Router();

const STRAVA_AUTH_URL = 'https://www.strava.com/oauth/authorize';
const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token';
const STRAVA_API = 'https://www.strava.com/api/v3';

function getEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing env var: ${key}`);
  return val;
}

// Refresh access token if expired
async function ensureFreshToken(): Promise<string> {
  const tokens = getTokens('strava');
  if (!tokens) throw new Error('Not connected to Strava');

  if (!isTokenExpired('strava')) {
    return tokens.access_token;
  }

  // Refresh
  const res = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: getEnv('STRAVA_CLIENT_ID'),
      client_secret: getEnv('STRAVA_CLIENT_SECRET'),
      grant_type: 'refresh_token',
      refresh_token: tokens.refresh_token,
    }),
  });

  if (!res.ok) {
    clearTokens('strava');
    throw new Error('Strava token refresh failed — re-authorize required');
  }

  const data = await res.json();
  setTokens('strava', {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at,
    athlete_id: tokens.athlete_id,
  });

  return data.access_token;
}

// GET /api/strava/authorize — redirect user to Strava OAuth
router.get('/authorize', (_req: Request, res: Response) => {
  const clientId = process.env.STRAVA_CLIENT_ID;
  const redirectUri = process.env.STRAVA_REDIRECT_URI;
  if (!clientId || !redirectUri) {
    res.redirect('/?error=strava_not_configured');
    return;
  }
  const url = `${STRAVA_AUTH_URL}?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=activity:read_all&approval_prompt=auto`;
  res.redirect(url);
});

// GET /api/strava/callback — handle OAuth redirect, exchange code for tokens
router.get('/callback', async (req: Request, res: Response) => {
  const { code } = req.query;
  if (!code || typeof code !== 'string') {
    res.status(400).json({ error: 'Missing authorization code' });
    return;
  }

  try {
    const tokenRes = await fetch(STRAVA_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: getEnv('STRAVA_CLIENT_ID'),
        client_secret: getEnv('STRAVA_CLIENT_SECRET'),
        code,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      const err = await tokenRes.text();
      res.status(400).json({ error: 'Token exchange failed', detail: err });
      return;
    }

    const data = await tokenRes.json();

    setTokens('strava', {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at,
      athlete_id: data.athlete?.id,
    });

    // Redirect back to the app with connection flag
    res.redirect('/?connected=strava');
  } catch (err) {
    res.status(500).json({ error: 'OAuth callback failed', detail: String(err) });
  }
});

// GET /api/strava/status — check if connected and configured
router.get('/status', (_req: Request, res: Response) => {
  const configured = !!(process.env.STRAVA_CLIENT_ID && process.env.STRAVA_CLIENT_SECRET);
  res.json({ connected: hasTokens('strava'), configured });
});

// GET /api/strava/athlete — fetch athlete profile
router.get('/athlete', async (_req: Request, res: Response) => {
  try {
    const token = await ensureFreshToken();
    const apiRes = await fetch(`${STRAVA_API}/athlete`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!apiRes.ok) {
      res.status(apiRes.status).json({ error: 'Strava API error' });
      return;
    }
    const data = await apiRes.json();
    res.json(data);
  } catch (err) {
    res.status(401).json({ error: String(err) });
  }
});

// GET /api/strava/activities — fetch activities with pagination
// Query params: after (epoch), before (epoch), page (default 1), per_page (default 200)
router.get('/activities', async (req: Request, res: Response) => {
  try {
    const token = await ensureFreshToken();
    const { after, before, page = '1', per_page = '200' } = req.query;

    const params = new URLSearchParams({
      page: String(page),
      per_page: String(per_page),
    });
    if (after) params.set('after', String(after));
    if (before) params.set('before', String(before));

    const apiRes = await fetch(`${STRAVA_API}/athlete/activities?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!apiRes.ok) {
      const text = await apiRes.text();
      res.status(apiRes.status).json({ error: 'Strava API error', detail: text });
      return;
    }

    const data = await apiRes.json();
    res.json(data);
  } catch (err) {
    res.status(401).json({ error: String(err) });
  }
});

// GET /api/strava/activities/new — incremental sync (activities since timestamp)
router.get('/activities/new', async (req: Request, res: Response) => {
  try {
    const token = await ensureFreshToken();
    const { since } = req.query;
    if (!since) {
      res.status(400).json({ error: 'Missing "since" parameter (epoch seconds)' });
      return;
    }

    // Fetch all pages since the timestamp
    const allActivities: unknown[] = [];
    let page = 1;
    while (true) {
      const params = new URLSearchParams({
        after: String(since),
        page: String(page),
        per_page: '200',
      });

      const apiRes = await fetch(`${STRAVA_API}/athlete/activities?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!apiRes.ok) break;

      const batch = await apiRes.json();
      if (!Array.isArray(batch) || batch.length === 0) break;

      allActivities.push(...batch);
      if (batch.length < 200) break;
      page++;
    }

    res.json(allActivities);
  } catch (err) {
    res.status(401).json({ error: String(err) });
  }
});

// POST /api/strava/disconnect — clear tokens
router.post('/disconnect', (_req: Request, res: Response) => {
  clearTokens('strava');
  res.json({ disconnected: true });
});

export default router;
