import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const getBarColor = (count, max) => {
  const ratio = max > 0 ? count / max : 0;
  if (ratio > 0.7) return '#ef4444';
  if (ratio > 0.4) return '#f59e0b';
  return '#10b981';
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1f2937] border border-[#374151] rounded-lg px-3 py-2 text-xs">
      <div className="text-gray-400">{`${String(label).padStart(2, '0')}:00`}</div>
      <div className="text-white font-bold">{payload[0].value} detections</div>
    </div>
  );
};

const HourlyActivityChart = ({ data = [] }) => {
  if (!data.length) {
    return (
      <div className="card">
        <div className="h-[220px] flex items-center justify-center text-gray-600 text-sm">
          No data available
        </div>
      </div>
    );
  }

  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="card">
      <div className="mb-4">
        <h3 className="text-white font-semibold text-base">Hourly Activity</h3>
        <p className="text-gray-500 text-xs mt-0.5">Detection frequency across 24 hours — 7-day window</p>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <XAxis
            dataKey="hour"
            tick={{ fill: '#6b7280', fontSize: 10 }}
            tickFormatter={(v) => `${String(v).padStart(2, '0')}`}
            interval={3}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#6b7280', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="count" radius={[3, 3, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={index} fill={getBarColor(entry.count, max)} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HourlyActivityChart;
