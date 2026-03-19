/**
 * Snapshot collector — run manually or via cron.
 *
 * Manual:  tsx collector.ts
 * Cron:    0 9 * * * cd /path/to/clawhub-trends && tsx collector.ts >> logs/collector.log 2>&1
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_BASE = 'https://topclawhubskills.com/api';
const SNAPSHOTS_DIR = path.join(__dirname, 'snapshots');

async function fetchAPI(endpoint: string) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'User-Agent': 'clawhub-trends/0.1.0' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${endpoint}`);
  return res.json();
}

async function collect() {
  const ts = new Date().toISOString();
  console.log(`[${ts}] Starting collection...`);

  const [stats, top_downloads, top_stars, newest] = await Promise.all([
    fetchAPI('/stats'),
    fetchAPI('/top-downloads?limit=100'),
    fetchAPI('/top-stars?limit=100'),
    fetchAPI('/newest'),
  ]);

  const date = ts.slice(0, 10);
  const snapshot = { timestamp: ts, date, stats, top_downloads, top_stars, newest };

  if (!fs.existsSync(SNAPSHOTS_DIR)) fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });
  const file = path.join(SNAPSHOTS_DIR, `${date}.json`);
  fs.writeFileSync(file, JSON.stringify(snapshot, null, 2));

  console.log(`[${ts}] Saved: ${file}`);
  console.log(`        skills=${stats.total_skills}  downloads=${stats.total_downloads}  certified=${stats.certified_count}`);
}

collect().catch(err => {
  console.error(`[${new Date().toISOString()}] Collection failed:`, err.message);
  process.exit(1);
});
