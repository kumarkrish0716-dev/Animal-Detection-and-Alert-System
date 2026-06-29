import { useEffect, useState } from 'react';
import useStore from '../../store/useStore';
import { formatUptime, formatHourRange, formatConfidence } from '../../utils/formatters';
import { getAnimalEmoji } from '../../utils/severity';

const StatCard = ({ label, value, sub, accent, children }) => (
  <div className="card relative overflow-hidden group hover:border-emerald-500/20 transition-colors duration-300">
    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
    <div className="stat-label mb-2">{label}</div>
    {children || (
      <>
        <div className={`stat-value uptime ${accent || 'text-white'}`}>{value}</div>
        {sub && <div className="text-xs text-gray-500 mt-1.5">{sub}</div>}
      </>
    )}
  </div>
);

const StatsCards = ({ analytics }) => {
  const [uptimeSecs, setUptimeSecs] = useState(analytics?.system_uptime_seconds || 0);

  useEffect(() => {
    const interval = setInterval(() => setUptimeSecs((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (analytics?.system_uptime_seconds !== undefined) {
      setUptimeSecs(analytics.system_uptime_seconds);
    }
  }, [analytics?.system_uptime_seconds]);

  const detections = useStore((s) => s.detections);
  const total = analytics?.total_detections ?? 0;
  const today = analytics?.detections_today ?? 0;
  const peakHour = analytics?.peak_hour ?? null;
  const topSpecies = analytics?.top_species ?? '--';

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard label="System Uptime" accent="text-emerald-400">
        <div className="stat-value uptime text-emerald-400">{formatUptime(uptimeSecs)}</div>
        <div className="text-xs text-gray-500 mt-1.5">hh:mm:ss</div>
      </StatCard>

      <StatCard label="Total Detections">
        <div className="flex items-baseline gap-3">
          <div className="stat-value">{total}</div>
          {today > 0 && (
            <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold">
              +{today} today
            </span>
          )}
        </div>
        <div className="text-xs text-gray-500 mt-1.5">all time</div>
      </StatCard>

      <StatCard
        label="Peak Hour"
        value={peakHour !== null ? formatHourRange(peakHour) : '--'}
        sub="highest activity"
      />

      <StatCard label="Top Species">
        <div className="flex items-center gap-2 mt-1">
          <span className="text-2xl">{getAnimalEmoji(topSpecies)}</span>
          <div>
            <div className="text-white font-semibold text-base leading-tight">{topSpecies || '--'}</div>
            <div className="text-xs text-gray-500 mt-0.5">most frequent</div>
          </div>
        </div>
      </StatCard>
    </div>
  );
};

export default StatsCards;
