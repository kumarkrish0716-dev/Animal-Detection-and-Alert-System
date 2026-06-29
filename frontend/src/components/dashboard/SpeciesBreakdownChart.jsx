import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getAnimalEmoji } from '../../utils/severity';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899', '#14b8a6', '#a3e635'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1f2937] border border-[#374151] rounded-lg px-3 py-2 text-xs">
      <div className="text-white font-bold">{payload[0].name}</div>
      <div className="text-gray-400">{payload[0].value} detections</div>
    </div>
  );
};

const CustomLegend = ({ payload }) => (
  <div className="mt-3 space-y-1.5 max-h-32 overflow-y-auto pr-1">
    {payload?.map((entry, i) => (
      <div key={i} className="flex items-center gap-2 text-xs">
        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
        <span className="text-gray-300 truncate">
          {getAnimalEmoji(entry.value)} {entry.value}
        </span>
        <span className="text-gray-500 ml-auto">{entry.payload?.value}</span>
      </div>
    ))}
  </div>
);

const SpeciesBreakdownChart = ({ data = {} }) => {
  const chartData = Object.entries(data)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  if (!chartData.length) {
    return (
      <div className="card">
        <div className="h-[220px] flex items-center justify-center text-gray-600 text-sm">
          No data available
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="mb-4">
        <h3 className="text-white font-semibold text-base">Species Breakdown</h3>
        <p className="text-gray-500 text-xs mt-0.5">Detection distribution by animal type</p>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <CustomLegend payload={chartData.map((d, i) => ({
        value: d.name,
        color: COLORS[i % COLORS.length],
        payload: d,
      }))} />
    </div>
  );
};

export default SpeciesBreakdownChart;
