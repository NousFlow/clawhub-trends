import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;
const API_BASE = 'https://topclawhubskills.com/api';
const SNAPSHOTS_DIR = path.join(__dirname, 'snapshots');

app.use(express.json());

if (!fs.existsSync(SNAPSHOTS_DIR)) fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });

async function fetchAPI(endpoint: string) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'User-Agent': 'clawhub-trends/0.1.0' },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`API returned ${res.status} for ${endpoint}`);
  return res.json();
}

// --- Proxy routes ---

app.get('/api/stats', async (_req, res) => {
  try { res.json(await fetchAPI('/stats')); }
  catch (e) { res.status(502).json({ error: String(e) }); }
});

app.get('/api/top-downloads', async (req, res) => {
  try { res.json(await fetchAPI(`/top-downloads?limit=${req.query.limit ?? 100}`)); }
  catch (e) { res.status(502).json({ error: String(e) }); }
});

app.get('/api/top-stars', async (req, res) => {
  try { res.json(await fetchAPI(`/top-stars?limit=${req.query.limit ?? 100}`)); }
  catch (e) { res.status(502).json({ error: String(e) }); }
});

app.get('/api/newest', async (_req, res) => {
  try { res.json(await fetchAPI('/newest')); }
  catch (e) { res.status(502).json({ error: String(e) }); }
});

app.get('/api/search', async (req, res) => {
  try { res.json(await fetchAPI(`/search?q=${encodeURIComponent(String(req.query.q ?? ''))}`)); }
  catch (e) { res.status(502).json({ error: String(e) }); }
});

app.get('/api/certified', async (_req, res) => {
  try { res.json(await fetchAPI('/certified')); }
  catch (e) { res.status(502).json({ error: String(e) }); }
});

// --- Snapshot routes ---

app.get('/api/snapshots', (_req, res) => {
  try {
    const files = fs.readdirSync(SNAPSHOTS_DIR)
      .filter(f => f.endsWith('.json'))
      .sort()
      .reverse();
    res.json(files.map(f => f.replace('.json', '')));
  } catch { res.json([]); }
});

app.get('/api/snapshots/:date', (req, res) => {
  const file = path.join(SNAPSHOTS_DIR, `${req.params.date}.json`);
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'Snapshot not found' });
  try { res.json(JSON.parse(fs.readFileSync(file, 'utf-8'))); }
  catch (e) { res.status(500).json({ error: String(e) }); }
});

// All unique skills seen across snapshots (for the history skill picker)
app.get('/api/history/skills', (_req, res) => {
  try {
    const files = fs.readdirSync(SNAPSHOTS_DIR).filter(f => f.endsWith('.json')).sort();
    const seen = new Map<string, { slug: string; display_name: string }>();
    for (const f of files) {
      const snap = JSON.parse(fs.readFileSync(path.join(SNAPSHOTS_DIR, f), 'utf-8'));
      for (const skill of [...(snap.top_downloads ?? []), ...(snap.top_stars ?? [])]) {
        if (!seen.has(skill.slug)) seen.set(skill.slug, { slug: skill.slug, display_name: skill.display_name });
      }
    }
    res.json([...seen.values()].sort((a, b) => a.display_name.localeCompare(b.display_name)));
  } catch { res.json([]); }
});

// Time series for one skill
app.get('/api/history/:slug', (req, res) => {
  try {
    const files = fs.readdirSync(SNAPSHOTS_DIR).filter(f => f.endsWith('.json')).sort();
    const points: { date: string; downloads: number; stars: number; rank: number }[] = [];
    for (const f of files) {
      const snap = JSON.parse(fs.readFileSync(path.join(SNAPSHOTS_DIR, f), 'utf-8'));
      const idx = (snap.top_downloads ?? []).findIndex((s: { slug: string }) => s.slug === req.params.slug);
      if (idx !== -1) {
        const skill = snap.top_downloads[idx];
        points.push({ date: snap.date, downloads: skill.downloads, stars: skill.stars, rank: idx + 1 });
      }
    }
    res.json(points);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

// Trigger a snapshot collection
app.post('/api/collect', async (_req, res) => {
  try {
    const [stats, top_downloads, top_stars, newest] = await Promise.all([
      fetchAPI('/stats'),
      fetchAPI('/top-downloads?limit=100'),
      fetchAPI('/top-stars?limit=100'),
      fetchAPI('/newest'),
    ]);
    const now = new Date();
    const date = now.toISOString().slice(0, 10);
    const snapshot = { timestamp: now.toISOString(), date, stats, top_downloads, top_stars, newest };
    fs.writeFileSync(path.join(SNAPSHOTS_DIR, `${date}.json`), JSON.stringify(snapshot, null, 2));
    res.json({ success: true, date });
  } catch (e) { res.status(502).json({ error: String(e) }); }
});

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
  const distDir = path.join(__dirname, 'dist');
  app.use(express.static(distDir));
  app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
