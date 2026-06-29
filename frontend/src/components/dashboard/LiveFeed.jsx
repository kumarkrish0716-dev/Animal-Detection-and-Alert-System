import useStore from '../../store/useStore';
import { formatTime, formatConfidence } from '../../utils/formatters';
import { getSeverityConfig, getAnimalEmoji } from '../../utils/severity';

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center h-[300px] text-center">
    <div className="text-4xl mb-3 opacity-30">📡</div>
    <p className="text-gray-600 text-sm font-mono">Waiting for events...</p>
    <p className="text-gray-700 text-xs mt-1">WebSocket connected, monitoring live</p>
  </div>
);

const FeedEntry = ({ event }) => {
  if (event.eventType === 'system_alert') {
    return (
      <div className="feed-entry border-l-4 border-l-red-500 bg-red-500/5 px-4 py-3 rounded-r-lg">
        <div className="flex items-center gap-2 text-xs text-red-400">
          <span className="font-bold">⚠ SYSTEM ALERT</span>
          <span className="text-gray-600 ml-auto font-mono">{formatTime(event.receivedAt)}</span>
        </div>
        <div className="text-gray-300 text-xs mt-1">{event.message || `Node ${event.node_id} offline`}</div>
      </div>
    );
  }

  const cfg = getSeverityConfig(event.severity);
  const isHigh = event.severity === 'HIGH';

  return (
    <div className={`feed-entry border-l-4 ${cfg.borderClass} px-4 py-3 rounded-r-lg ${cfg.bgOpacity} ${isHigh ? 'ring-1 ring-red-500/20' : ''}`}>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-base">{getAnimalEmoji(event.animal_name)}</span>
        <span className={`text-xs font-bold ${cfg.textClass}`}>{event.severity}</span>
        <span className="text-white text-xs font-medium">{event.animal_name}</span>
        <span className="text-gray-500 text-xs">·</span>
        <span className="text-emerald-400 text-xs font-mono">{formatConfidence(event.confidence)}</span>
        <span className="text-gray-600 text-xs ml-auto font-mono">{formatTime(event.receivedAt)}</span>
      </div>
      <div className="text-gray-500 text-xs mt-0.5 pl-6">📍 {event.location}</div>
    </div>
  );
};

const LiveFeed = () => {
  const liveEvents = useStore((s) => s.liveEvents);

  return (
    <div className="card flex flex-col h-full min-h-[420px]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold text-base">Live Feed</h3>
          <p className="text-gray-500 text-xs mt-0.5">Real-time event stream</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-400">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          LIVE
        </div>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto pr-1 max-h-[380px]">
        {liveEvents.length === 0 ? (
          <EmptyState />
        ) : (
          liveEvents.map((event, i) => <FeedEntry key={i} event={event} />)
        )}
      </div>
    </div>
  );
};

export default LiveFeed;
