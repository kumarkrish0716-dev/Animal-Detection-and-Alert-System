import { Link } from 'react-router-dom';
import { formatTime, formatConfidence } from '../../utils/formatters';
import { getSeverityConfig, getAnimalEmoji } from '../../utils/severity';

const SeverityBadge = ({ severity }) => {
  const cfg = getSeverityConfig(severity);
  return <span className={cfg.bgClass}>{severity}</span>;
};

const EmptyRow = () => (
  <tr>
    <td colSpan={7} className="py-12 text-center text-gray-600 text-sm">
      <div className="text-3xl mb-2">🦌</div>
      No detections yet — run simulate_detection.py or seed the database
    </td>
  </tr>
);

const RecentDetections = ({ detections = [] }) => {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-white font-semibold text-base">Recent Detections</h3>
          <p className="text-gray-500 text-xs mt-0.5">Last 10 events</p>
        </div>
        <Link
          to="/detections"
          className="text-emerald-400 hover:text-emerald-300 text-sm font-medium flex items-center gap-1 transition-colors"
        >
          View all →
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1f2937]">
              {['Time', 'Animal', 'Confidence', 'Location', 'Severity', 'Alert', 'Actions'].map((h) => (
                <th key={h} className="text-left py-2 px-3 text-gray-500 text-xs uppercase tracking-wider font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f2937]">
            {detections.length === 0 ? (
              <EmptyRow />
            ) : (
              detections.slice(0, 10).map((d) => (
                <tr key={d.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="py-3 px-3 text-gray-400 font-mono text-xs">{formatTime(d.timestamp)}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span>{getAnimalEmoji(d.animal_name)}</span>
                      <span className="text-white font-medium">{d.animal_name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-400">{formatConfidence(d.confidence)}</td>
                  <td className="py-3 px-3 text-gray-400 text-xs">{d.location}</td>
                  <td className="py-3 px-3"><SeverityBadge severity={d.severity} /></td>
                  <td className="py-3 px-3">
                    {d.alert_triggered ? (
                      <span className="text-red-400 text-xs font-semibold">🔔 YES</span>
                    ) : (
                      <span className="text-gray-600 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <Link
                      to={`/detections?id=${d.id}`}
                      className="text-emerald-500 hover:text-emerald-400 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentDetections;
