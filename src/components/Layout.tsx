import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, Search, History } from 'lucide-react';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/trending', label: 'Trending', icon: TrendingUp },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/history', label: 'History', icon: History },
];

export default function Layout() {
  return (
    <div className="flex h-screen bg-[#0d1117] text-[#e6edf3] font-mono overflow-hidden">
      <aside className="w-44 flex-shrink-0 border-r border-[#21262d] flex flex-col">
        <div className="px-4 py-4 border-b border-[#21262d] flex items-center gap-2">
          <span className="text-lg">&#x1F99E;</span>
          <div>
            <div className="text-sm font-bold leading-tight">ClawHub</div>
            <div className="text-[10px] text-[#8b949e]">Trends</div>
          </div>
        </div>

        <nav className="flex-1 py-2">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-4 py-2 text-xs transition-colors ${
                  isActive
                    ? 'text-[#ff7b54] bg-[#ff7b54]/10 border-r-2 border-[#ff7b54]'
                    : 'text-[#8b949e] hover:text-[#e6edf3] hover:bg-white/5'
                }`
              }
            >
              <Icon size={13} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-3 border-t border-[#21262d] text-[10px] text-[#8b949e]">
          clawhub.ai
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
