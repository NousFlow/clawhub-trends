import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import { getStats, getTopDownloads, getNewest, triggerCollect } from '../api';
import SkillTable from '../components/SkillTable';
import { fmtNum } from '../lib/format';
import type { Skill, Stats } from '../types';

const CAT_COLORS = [
  '#ff7b54', '#58a6ff', '#3fb950', '#d29922', '#bc8cff',
  '#39d353', '#ff6b6b', '#4fc3f7', '#ffd700', '#ff9800', '#e91e63',
];

const TT_STYLE = {
  contentStyle: { backgroundColor: '#161b22', border: '1px solid #21262d', borderRadius: 4, fontSize: 11 },
  labelStyle: { color: '#e6edf3' },
  itemStyle: { color: '#ff7b54' },
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [topDl, setTopDl] = useState<Skill[]>([]);
  const [newest, setNewest] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [collecting, setCollecting] = useState(false);
  const [updatedAt, setUpdatedAt] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [s, td, n] = await Promise.all([getStats(), getTopDownloads(20), getNewest()]);
      setStats(s);
      setTopDl(Array.isArray(td) ? td : []);
      setNewest(Array.isArray(n) ? n : []);
      setUpdatedAt(new Date().toLocaleTimeString());
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  async function handleCollect() {
    setCollecting(true);
    try { await triggerCollect(); await load(); }
    catch (e) { setError(String(e)); }
    finally { setCollecting(false); }
  }

  const catData = stats?.categories
    ? Object.entries(stats.categories).map(([name, value]) => ({ name, value }))
    : [];

  const barData = topDl.slice(0, 10).map(s => ({
    name: s.display_name.length > 14 ? s.display_name.slice(0, 14) + '…' : s.display_name,
    downloads: s.downloads,
  }));

  if (loading) return (
    <div className="flex items-center justify-center h-full text-[#8b949e]">
      <div className="text-center space-y-2">
        <div className="text-3xl">&#x1F99E;</div>
        <div className="text-xs animate-pulse">Loading...</div>
      </div>
    </div>
  );

  if (error) return (
    <div className="p-6">
      <div className="bg-[#f85149]/10 border border-[#f85149]/30 rounded p-4 text-xs space-y-1">
        <div className="text-[#f85149] font-bold">API Error</div>
        <div className="text-[#f85149] font-mono">{error}</div>
        <div className="text-[#8b949e] pt-1">
          Make sure the server is running and <code>topclawhubskills.com</code> is reachable.
        </div>
        <button onClick={load} className="mt-2 px-3 py-1 border border-[#21262d] rounded text-[#8b949e] hover:text-[#e6edf3] transition-colors">
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold text-[#e6edf3]">Dashboard</h1>
          {updatedAt && <div className="text-[10px] text-[#8b949e]">Updated {updatedAt}</div>}
        </div>
        <button
          onClick={handleCollect}
          disabled={collecting}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] bg-[#ff7b54]/10 border border-[#ff7b54]/30 text-[#ff7b54] rounded hover:bg-[#ff7b54]/20 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={11} className={collecting ? 'animate-spin' : ''} />
          {collecting ? 'Saving...' : 'Save Snapshot'}
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-3">
        <StatCard title="Total Skills" value={fmtNum(stats?.total_skills)} />
        <StatCard title="Total Downloads" value={fmtNum(stats?.total_downloads)} />
        <StatCard
          title="Certified"
          value={fmtNum(stats?.certified_count)}
          sub={stats && stats.total_skills > 0
            ? `${((stats.certified_count / stats.total_skills) * 100).toFixed(1)}% of total`
            : ''}
        />
        <StatCard title="Categories" value={String(catData.length || 11)} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-3 bg-[#161b22] border border-[#21262d] rounded p-4">
          <div className="text-[10px] text-[#8b949e] uppercase tracking-wider mb-3">Top 10 by Downloads</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} margin={{ top: 0, right: 0, left: -15, bottom: 45 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#21262d" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#8b949e', fontSize: 9 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis tick={{ fill: '#8b949e', fontSize: 9 }} tickFormatter={fmtNum} width={40} />
              <Tooltip {...TT_STYLE} formatter={(v: number) => [v.toLocaleString(), 'downloads']} />
              <Bar dataKey="downloads" fill="#ff7b54" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="col-span-2 bg-[#161b22] border border-[#21262d] rounded p-4">
          <div className="text-[10px] text-[#8b949e] uppercase tracking-wider mb-3">By Category</div>
          {catData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={catData} dataKey="value" nameKey="name"
                  cx="50%" cy="44%" innerRadius={48} outerRadius={72} paddingAngle={2}
                >
                  {catData.map((_, i) => <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
                </Pie>
                <Tooltip {...TT_STYLE} formatter={(v: number) => [v.toLocaleString(), 'skills']} />
                <Legend wrapperStyle={{ fontSize: 9, color: '#8b949e' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-[#8b949e] text-xs">
              No category data
            </div>
          )}
        </div>
      </div>

      {/* Newest */}
      <div className="bg-[#161b22] border border-[#21262d] rounded">
        <div className="px-4 py-2.5 border-b border-[#21262d] text-[10px] text-[#8b949e] uppercase tracking-wider">
          Newest Skills
        </div>
        {newest.length > 0
          ? <SkillTable skills={newest.slice(0, 10)} showDate />
          : <div className="px-4 py-6 text-xs text-[#8b949e] text-center">No data</div>
        }
      </div>
    </div>
  );
}

function StatCard({ title, value, sub }: { title: string; value: string; sub?: string }) {
  return (
    <div className="bg-[#161b22] border border-[#21262d] rounded p-3">
      <div className="text-[10px] text-[#8b949e] uppercase tracking-wider">{title}</div>
      <div className="text-2xl font-bold text-[#e6edf3] mt-0.5">{value}</div>
      {sub && <div className="text-[10px] text-[#8b949e] mt-0.5">{sub}</div>}
    </div>
  );
}
