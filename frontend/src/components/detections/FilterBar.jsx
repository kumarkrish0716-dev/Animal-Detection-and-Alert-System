import { useState } from 'react';

const ANIMALS = [
  'Asian Elephant', 'Wild Boar', 'Leopard', 'Tiger', 'Wolf',
  'Hyena', 'Spotted Deer', 'Cow', 'Cattle', 'Monkey',
];

const FilterBar = ({ filters, onChange, onReset }) => {
  return (
    <div className="card">
      <div className="flex flex-wrap gap-3 items-end">
        {/* Animal filter */}
        <div className="flex flex-col gap-1.5 min-w-[160px]">
          <label className="text-xs text-gray-500 uppercase tracking-wider">Animal</label>
          <select
            className="input"
            value={filters.animal_name || ''}
            onChange={(e) => onChange({ ...filters, animal_name: e.target.value })}
          >
            <option value="">All species</option>
            {ANIMALS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>

        {/* Severity filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-gray-500 uppercase tracking-wider">Severity</label>
          <div className="flex gap-1.5">
            {['HIGH', 'MEDIUM', 'LOW'].map((s) => (
              <button
                key={s}
                onClick={() => onChange({ ...filters, severity: filters.severity === s ? '' : s })}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors duration-200 ${
                  filters.severity === s
                    ? s === 'HIGH'
                      ? 'bg-red-500/20 border-red-500/40 text-red-400'
                      : s === 'MEDIUM'
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                      : 'bg-blue-500/20 border-blue-500/40 text-blue-400'
                    : 'bg-transparent border-[#1f2937] text-gray-500 hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Date range */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-gray-500 uppercase tracking-wider">From</label>
          <input
            type="date"
            className="input"
            value={filters.start_date || ''}
            onChange={(e) => onChange({ ...filters, start_date: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-gray-500 uppercase tracking-wider">To</label>
          <input
            type="date"
            className="input"
            value={filters.end_date || ''}
            onChange={(e) => onChange({ ...filters, end_date: e.target.value })}
          />
        </div>

        {/* Alert toggle */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-gray-500 uppercase tracking-wider">Alert Only</label>
          <button
            onClick={() => onChange({ ...filters, alert_triggered: filters.alert_triggered === 'true' ? '' : 'true' })}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              filters.alert_triggered === 'true'
                ? 'bg-red-500/20 border-red-500/30 text-red-400'
                : 'bg-transparent border-[#1f2937] text-gray-500 hover:text-white'
            }`}
          >
            🔔 Alerted
          </button>
        </div>

        {/* Reset */}
        <button onClick={onReset} className="btn-ghost text-xs ml-auto">
          Reset filters
        </button>
      </div>
    </div>
  );
};

export default FilterBar;
