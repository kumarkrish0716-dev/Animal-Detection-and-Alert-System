import { formatDateTime, formatConfidence } from '../../utils/formatters';
import { getSeverityConfig, getAnimalEmoji } from '../../utils/severity';

const SeverityBadge = ({ severity }) => {
  const cfg = getSeverityConfig(severity);
  return <span className={cfg.bgClass}>{severity}</span>;
};

const DetectionTable = ({ items = [], total, page, limit, onPageChange, onView, onDelete }) => {
  const totalPages = Math.ceil(total / limit);

  if (items.length === 0) {
    return (
      <div className="card py-16 text-center">
        <div className="text-5xl mb-4 opacity-20">🦌</div>
        <p className="text-gray-500 text-sm">No detections match your filters</p>
        <p className="text-gray-600 text-xs mt-1">Try adjusting the filter criteria</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1f2937]">
              {['#', 'Timestamp', 'Animal', 'Confidence', 'Location', 'Severity', 'Alert', 'Actions'].map((h) => (
                <th key={h} className="text-left py-3 px-3 text-gray-500 text-xs uppercase tracking-wider font-medium whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f2937]">
            {items.map((d) => (
              <tr key={d.id} className="hover:bg-white/[0.025] transition-colors group cursor-pointer" onClick={() => onView(d.id)}>
                <td className="py-3 px-3 text-gray-600 font-mono text-xs">{d.id}</td>
                <td className="py-3 px-3 text-gray-400 font-mono text-xs whitespace-nowrap">{formatDateTime(d.timestamp)}</td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{getAnimalEmoji(d.animal_name)}</span>
                    <span className="text-white font-medium whitespace-nowrap">{d.animal_name}</span>
                  </div>
                </td>
                <td className="py-3 px-3 font-mono text-emerald-400 font-semibold">{formatConfidence(d.confidence)}</td>
                <td className="py-3 px-3 text-gray-400 text-xs whitespace-nowrap">{d.location}</td>
                <td className="py-3 px-3"><SeverityBadge severity={d.severity} /></td>
                <td className="py-3 px-3">
                  {d.alert_triggered
                    ? <span className="text-red-400 text-xs font-bold">🔔 YES</span>
                    : <span className="text-gray-600 text-xs">—</span>
                  }
                </td>
                <td className="py-3 px-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); onView(d.id); }}
                    className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold"
                  >
                    View
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(d.id); }}
                    className="text-red-500/60 hover:text-red-400 text-xs"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-5 pt-4 border-t border-[#1f2937]">
        <span className="text-xs text-gray-500">
          Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
        </span>
        <div className="flex gap-1.5">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="px-3 py-1.5 rounded text-xs border border-[#1f2937] text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            ← Prev
          </button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const p = page <= 3 ? i + 1 : page - 2 + i;
            if (p < 1 || p > totalPages) return null;
            return (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className={`px-3 py-1.5 rounded text-xs border transition-colors ${
                  p === page
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                    : 'border-[#1f2937] text-gray-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            );
          })}
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            className="px-3 py-1.5 rounded text-xs border border-[#1f2937] text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
};

export default DetectionTable;
