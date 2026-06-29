import { NavLink } from 'react-router-dom';
import useStore from '../../store/useStore';

const NAV_ITEMS = [
  { to: '/', label: 'Overview' },
  { to: '/detections', label: 'Detections' },
  { to: '/emergency', label: 'Emergency' },
  { to: '/settings', label: 'Support' },
];

const WS_STATUS_LABELS = {
  CONNECTED: { label: 'ONLINE', color: 'bg-emerald-500', text: 'text-emerald-400' },
  CONNECTING: { label: 'CONNECTING...', color: 'bg-amber-500', text: 'text-amber-400' },
  RECONNECTING: { label: 'RECONNECTING', color: 'bg-amber-500 animate-pulse', text: 'text-amber-400' },
  DISCONNECTED: { label: 'OFFLINE / POTENTIAL TAMPER', color: 'bg-red-500', text: 'text-red-400' },
};

const Navbar = () => {
  const { wsStatus, systemStatus } = useStore();

  const isOffline = systemStatus === 'OFFLINE' || wsStatus === 'DISCONNECTED';
  const statusConfig = isOffline
    ? WS_STATUS_LABELS.DISCONNECTED
    : (WS_STATUS_LABELS[wsStatus] || WS_STATUS_LABELS.CONNECTING);

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-[#0a0f1e]/90 backdrop-blur-md border-b border-[#1f2937] flex items-center px-6 z-30">
      {/* Logo (mobile) */}
      <div className="flex items-center gap-2 lg:hidden mr-4">
        <span className="text-xl">🐾</span>
        <span className="font-bold text-white text-sm">WildGuard</span>
      </div>

      {/* Nav links */}
      <nav className="hidden md:flex items-center gap-1 flex-1">
        {NAV_ITEMS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200
              ${isActive ? 'text-white bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      {/* System status indicator */}
      <div className={`ml-auto flex items-center gap-2 px-4 py-2 rounded-lg border ${
        isOffline
          ? 'bg-red-500/10 border-red-500/30 animate-pulse'
          : 'bg-[#111827] border-[#1f2937]'
      }`}>
        <div className={`w-2 h-2 rounded-full ${statusConfig.color}`} />
        <span className={`text-xs font-bold tracking-wide ${statusConfig.text}`}>
          {statusConfig.label}
        </span>
      </div>
    </header>
  );
};

export default Navbar;
