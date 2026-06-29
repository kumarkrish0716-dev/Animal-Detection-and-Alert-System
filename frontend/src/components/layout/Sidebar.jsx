import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: '◈' },
  { to: '/detections', label: 'Detections', icon: '◉' },
  { to: '/analytics', label: 'Analytics', icon: '◎' },
  { to: '/emergency', label: 'Emergency', icon: '⚑' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

const Sidebar = () => (
  <aside className="fixed left-0 top-0 h-full w-64 bg-[#0d1424] border-r border-[#1f2937] flex flex-col z-40 hidden lg:flex">
    {/* Logo */}
    <div className="px-6 py-6 border-b border-[#1f2937]">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xl">
          🐾
        </div>
        <div>
          <div className="font-bold text-white text-lg leading-tight tracking-tight">WildGuard</div>
          <div className="text-[10px] text-gray-500 uppercase tracking-widest">Wildlife Monitor</div>
        </div>
      </div>
    </div>

    {/* Navigation */}
    <nav className="flex-1 px-3 py-4 space-y-1">
      {NAV_ITEMS.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
            ${isActive
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`
          }
        >
          <span className="text-base">{icon}</span>
          {label}
        </NavLink>
      ))}
    </nav>

    {/* Footer */}
    <div className="px-6 py-4 border-t border-[#1f2937]">
      <div className="text-[10px] text-gray-600 uppercase tracking-widest">WildGuard v1.0.0</div>
      <div className="text-[11px] text-gray-600 mt-1">DSCE Bangalore</div>
    </div>
  </aside>
);

export default Sidebar;
