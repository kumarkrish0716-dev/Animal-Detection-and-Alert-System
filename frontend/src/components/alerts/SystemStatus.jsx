import useStore from '../../store/useStore';
import { formatRelative } from '../../utils/formatters';

const SystemStatus = () => {
  const { systemStatus, wsStatus, lastHeartbeat } = useStore();

  const isOnline = systemStatus === 'ONLINE' && wsStatus === 'CONNECTED';
  const isReconnecting = wsStatus === 'RECONNECTING' || wsStatus === 'CONNECTING';

  return (
    <div className={`card p-4 ${!isOnline && !isReconnecting ? 'border-red-500/30 glow-red' : 'border-emerald-500/10'}`}>
      <div className="stat-label mb-3">System Status</div>
      <div className="flex items-center gap-3">
        <div className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 ${
          isOnline
            ? 'border-emerald-500 bg-emerald-500/10'
            : isReconnecting
            ? 'border-amber-500 bg-amber-500/10'
            : 'border-red-500 bg-red-500/10'
        }`}>
          <div className={`w-3 h-3 rounded-full ${
            isOnline
              ? 'bg-emerald-500 animate-pulse'
              : isReconnecting
              ? 'bg-amber-500 animate-pulse'
              : 'bg-red-500'
          }`} />
        </div>
        <div>
          <div className={`font-bold text-sm ${
            isOnline ? 'text-emerald-400' : isReconnecting ? 'text-amber-400' : 'text-red-400'
          }`}>
            {isOnline ? 'ONLINE' : isReconnecting ? 'RECONNECTING' : 'OFFLINE / POTENTIAL TAMPER'}
          </div>
          <div className="text-gray-500 text-xs mt-0.5">
            {lastHeartbeat ? `Last heartbeat ${formatRelative(lastHeartbeat)}` : 'No heartbeat received'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemStatus;
