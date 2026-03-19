import { useState, useRef } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { search } from '../api';
import SkillTable from '../components/SkillTable';
import type { Skill } from '../types';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleChange(val: string) {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val.trim()) { setResults([]); setSearched(false); return; }
    debounceRef.current = setTimeout(() => doSearch(val.trim()), 400);
  }

  async function doSearch(q: string) {
    setLoading(true);
    setError(null);
    try {
      const data = await search(q);
      setResults(Array.isArray(data) ? data : []);
      setSearched(true);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-5 space-y-4">
      <h1 className="text-sm font-bold text-[#e6edf3]">Search</h1>

      {/* Search input */}
      <div className="relative">
        <SearchIcon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b949e]" />
        <input
          type="text"
          value={query}
          onChange={e => handleChange(e.target.value)}
          placeholder="Search skills by name or keyword..."
          className="w-full bg-[#161b22] border border-[#21262d] rounded pl-8 pr-4 py-2.5 text-xs text-[#e6edf3] placeholder-[#8b949e] focus:outline-none focus:border-[#ff7b54] transition-colors"
          autoFocus
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#8b949e] animate-pulse">
            Searching...
          </div>
        )}
      </div>

      {error && (
        <div className="bg-[#f85149]/10 border border-[#f85149]/30 rounded p-3 text-xs text-[#f85149]">
          {error}
        </div>
      )}

      {!query && !searched && (
        <div className="text-center py-16 text-[#8b949e]">
          <SearchIcon size={28} className="mx-auto mb-3 opacity-30" />
          <div className="text-xs">Type to search 13,000+ skills</div>
          <div className="text-[10px] mt-1 text-[#8b949e]/60">Results update as you type</div>
        </div>
      )}

      {searched && !loading && (
        <div className="bg-[#161b22] border border-[#21262d] rounded">
          <div className="px-4 py-2 border-b border-[#21262d] flex items-center justify-between">
            <span className="text-[10px] text-[#8b949e] uppercase tracking-wider">Results</span>
            <span className="text-[10px] text-[#8b949e]">
              {results.length} {results.length === 1 ? 'skill' : 'skills'}
              {query && <> for <span className="text-[#e6edf3]">&ldquo;{query}&rdquo;</span></>}
            </span>
          </div>
          {results.length > 0
            ? <SkillTable skills={results} />
            : (
              <div className="px-4 py-8 text-center text-xs text-[#8b949e]">
                No skills found for &ldquo;{query}&rdquo;
              </div>
            )
          }
        </div>
      )}
    </div>
  );
}
