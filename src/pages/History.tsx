import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { getSnapshots, getHistorySkills, getHistory } from '../api';
import { fmtNum } from '../lib/format';
import type { HistoryPoint } from '../types';

const TT_STYLE = {
  contentStyle: { backgroundColor: '#161b22', border: '1px solid #21262d', borderRadius: 4, fontSize: 11 },
  labelStyle: { color: '#e6edf3' },
};

export default function History() {
  const [snapshots, setSnapshots] = useState<string[]>([]);
  const [skills, setSkills] = useState<{ slug: string; display_name: string }[]>([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [points, setPoints] = useState<HistoryPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingChart, setLoadingChart] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getSnapshots(), getHistorySkills()])
      .then(([snaps, skillList]) => {
        setSnapshots(snaps);
        setSkills(skillList);
      })
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  async function loadHistory(slug: string) {
    if (!slug) return;
    setSelectedSlug(slug);
    setLoadingChart(true);
    try {
      const data = await getHistory(slug);
      setPoints(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoadingChart(false);
    }
  }

  const selectedSkill = skills.find(s => s.slug === selectedSlug);

  if (loading) return (
    <div className="flex items-center justify-center h-full text-[#8b949e] text-xs animate-pulse">
      Loading...
    </div>
  );

  // No snapshots yet — onboarding state
  if (snapshots.length === 0) return (
    <div className="p-5 space-y-4">
      <h1 className="text-sm font-bold text-[#e6edf3]">History</h1>
      <div className="bg-[#161b22] border border-[#21262d] rounded p-6 text-center space-y-3">
        <div className="text-2xl">&#x1F4C8;</div>
        <div className="text-sm text-[#e6edf3]">No snapshots yet</div>
        <div className="text-xs text-[#8b949e] max-w-md mx-auto leading-relaxed">
          History requires collected data. Click <span className="text-[#ff7b54]">Save Snapshot</span> on the
          Dashboard, or run the collector script on your Mac mini:
        </div>
        <pre className="inline-block text-left bg-[#0d1117] border border-[#21262d] rounded px-4 py-2 text-[11px] text-[#3fb950] mt-2">
          tsx collector.ts
        </pre>
        <div className="text-[10px] text-[#8b949e]">
          Schedule daily: <code className="text-[#58a6ff]">crontab -e</code> → add{' '}
          <code className="text-[#58a6ff]">0 9 * * * cd /path/to/clawhub-trends && tsx collector.ts</code>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-sm font-bold text-[#e6edf3]">History</h1>
        <span className="text-[10px] text-[#8b949e]">{snapshots.length} snapshots</span>
      </div>

      {error && (
        <div className="bg-[#f85149]/10 border border-[#f85149]/30 rounded p-3 text-xs text-[#f85149]">
          {error}
        </div>
      )}

      {/* Skill picker */}
      <div className="flex items-center gap-3">
        <label className="text-xs text-[#8b949e] whitespace-nowrap">Track skill:</label>
        <select
          value={selectedSlug}
          onChange={e => loadHistory(e.target.value)}
          className="flex-1 bg-[#161b22] border border-[#21262d] text-xs text-[#e6edf3] rounded px-3 py-1.5 focus:outline-none focus:border-[#ff7b54] transition-colors"
        >
          <option value="">— Select a skill —</option>
          {skills.map(s => (
            <option key={s.slug} value={s.slug}>{s.display_name}</option>
          ))}
        </select>
      </div>

      {/* Chart */}
      {selectedSlug && (
        <div className="bg-[#161b22] border border-[#21262d] rounded p-4">
          <div className="text-[10px] text-[#8b949e] uppercase tracking-wider mb-3">
            {selectedSkill?.display_name ?? selectedSlug} — Downloads over time
          </div>
          {loadingChart ? (
            <div className="flex items-center justify-center h-[200px] text-[#8b949e] text-xs animate-pulse">
              Loading...
            </div>
          ) : points.length === 0 ? (
            <div className="flex items-center justify-center h-[200px] text-[#8b949e] text-xs">
              Skill not found in snapshots
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={points} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#21262d" />
                <XAxis dataKey="date" tick={{ fill: '#8b949e', fontSize: 9 }} />
                <YAxis yAxisId="dl" tick={{ fill: '#8b949e', fontSize: 9 }} tickFormatter={fmtNum} />
                <YAxis yAxisId="rank" orientation="right" tick={{ fill: '#8b949e', fontSize: 9 }} reversed />
                <Tooltip
                  {...TT_STYLE}
                  formatter={(v: number, name: string) => [
                    name === 'rank' ? `#${v}` : v.toLocaleString(),
                    name === 'rank' ? 'Rank' : name === 'downloads' ? 'Downloads' : 'Stars',
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: 10, color: '#8b949e' }} />
                <Line yAxisId="dl" type="monotone" dataKey="downloads" stroke="#ff7b54" strokeWidth={1.5} dot={{ r: 3 }} name="downloads" />
                <Line yAxisId="dl" type="monotone" dataKey="stars" stroke="#d29922" strokeWidth={1.5} dot={{ r: 3 }} name="stars" />
                <Line yAxisId="rank" type="monotone" dataKey="rank" stroke="#58a6ff" strokeWidth={1.5} dot={{ r: 3 }} strokeDasharray="4 2" name="rank" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {/* Snapshots list */}
      <div className="bg-[#161b22] border border-[#21262d] rounded">
        <div className="px-4 py-2 border-b border-[#21262d] text-[10px] text-[#8b949e] uppercase tracking-wider">
          Available Snapshots
        </div>
        <div className="divide-y divide-[#21262d]">
          {snapshots.map(date => (
            <div key={date} className="px-4 py-2 text-xs text-[#8b949e] font-mono hover:text-[#e6edf3] transition-colors">
              {date}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
