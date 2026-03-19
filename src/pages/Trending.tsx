import { useState, useEffect } from 'react';
import { getTopDownloads, getTopStars } from '../api';
import SkillTable from '../components/SkillTable';
import type { Skill } from '../types';

type Tab = 'downloads' | 'stars';

export default function Trending() {
  const [tab, setTab] = useState<Tab>('downloads');
  const [dlSkills, setDlSkills] = useState<Skill[]>([]);
  const [starSkills, setStarSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(50);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [dl, st] = await Promise.all([getTopDownloads(100), getTopStars(100)]);
      setDlSkills(Array.isArray(dl) ? dl : []);
      setStarSkills(Array.isArray(st) ? st : []);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  const skills = tab === 'downloads' ? dlSkills : starSkills;
  const visible = skills.slice(0, limit);

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-sm font-bold text-[#e6edf3]">Trending</h1>
        <select
          value={limit}
          onChange={e => setLimit(Number(e.target.value))}
          className="bg-[#161b22] border border-[#21262d] text-[#8b949e] text-xs rounded px-2 py-1 focus:outline-none focus:border-[#ff7b54]"
        >
          <option value={25}>Top 25</option>
          <option value={50}>Top 50</option>
          <option value={100}>Top 100</option>
        </select>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-[#21262d]">
        {(['downloads', 'stars'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs capitalize transition-colors border-b-2 -mb-px ${
              tab === t
                ? 'border-[#ff7b54] text-[#ff7b54]'
                : 'border-transparent text-[#8b949e] hover:text-[#e6edf3]'
            }`}
          >
            {t === 'downloads' ? 'By Downloads' : 'By Stars'}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-16 text-[#8b949e] text-xs animate-pulse">
          Loading...
        </div>
      )}

      {error && (
        <div className="bg-[#f85149]/10 border border-[#f85149]/30 rounded p-3 text-xs text-[#f85149]">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="bg-[#161b22] border border-[#21262d] rounded">
          <div className="px-4 py-2 border-b border-[#21262d] flex items-center justify-between">
            <span className="text-[10px] text-[#8b949e] uppercase tracking-wider">
              {tab === 'downloads' ? 'Most Downloaded' : 'Most Starred'}
            </span>
            <span className="text-[10px] text-[#8b949e]">{visible.length} skills</span>
          </div>
          {visible.length > 0
            ? <SkillTable skills={visible} />
            : <div className="px-4 py-6 text-xs text-[#8b949e] text-center">No data</div>
          }
        </div>
      )}
    </div>
  );
}
