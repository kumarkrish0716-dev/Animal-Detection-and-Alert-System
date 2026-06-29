import { useEffect, useState } from 'react';
import { fetchAnalyticsSummary, fetchTrends } from '../services/api';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend, CartesianGrid
} from 'recharts';
import { getAnimalEmoji } from '../utils/severity';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];

const Analytics = () => {
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [trendDays, setTrendDays] = useState(7);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const [sumData, trendData] = await Promise.all([
          fetchAnalyticsSummary(),
          fetchTrends(trendDays)
        ]);
        setSummary(sumData);
        setTrends(trendData);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, [trendDays]);

  const alertRate = summary && summary.total_detections > 0
    ? ((summary.alerts_triggered / summary.total_detections) * 100).toFixed(1)
    : '0';

  const speciesData = summary
    ? Object.entries(summary.species_breakdown).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Analytics & Trends</h1>
          <p className="text-gray-500 text-xs mt-1">
            Aggregated statistical metrics and historical animal activity trends.
          </p>
        </div>
        <div className="flex gap-1 bg-[#111827] border border-[#1f2937] p-1 rounded-lg">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              onClick={() => setTrendDays(d)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                trendDays === d
                  ? 'bg-emerald-500 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-gray-500 text-xs font-mono">Calculating metrics...</p>
        </div>
      ) : (
        <>
          {/* Summary Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card">
              <div className="stat-label">Alert Mitigation Rate</div>
              <div className="stat-value text-red-400 mt-1">{alertRate}%</div>
              <div className="text-xs text-gray-500 mt-1">{summary?.alerts_triggered} deterrents active</div>
            </div>
            <div className="card">
              <div className="stat-label">Avg Confidence</div>
              <div className="stat-value text-emerald-400 mt-1">87%</div>
              <div className="text-xs text-gray-500 mt-1">YOLOv8n precision</div>
            </div>
            <div className="card">
              <div className="stat-label">Busiest Hour</div>
              <div className="stat-value text-white mt-1">
                {summary?.peak_hour !== undefined ? `${String(summary.peak_hour).padStart(2, '0')}:00` : '--'}
              </div>
              <div className="text-xs text-gray-500 mt-1">Peak animal movement</div>
            </div>
            <div className="card">
              <div className="stat-label">Total Telemetry</div>
              <div className="stat-value text-white mt-1">{summary?.total_detections}</div>
              <div className="text-xs text-gray-500 mt-1">Recorded events</div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left: Trend Line Chart */}
            <div className="xl:col-span-2 card">
              <h3 className="text-white font-semibold text-sm mb-4">Daily Intrusions (Last {trendDays} Days)</h3>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={trends} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: 8 }}
                    labelStyle={{ color: '#9ca3af', fontSize: 11 }}
                    itemStyle={{ color: '#fff', fontSize: 12 }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Right: Species Distribution */}
            <div className="card flex flex-col">
              <h3 className="text-white font-semibold text-sm mb-4">Species Distribution</h3>
              <div className="flex-1 flex items-center justify-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={speciesData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      innerRadius={45}
                      paddingAngle={2}
                    >
                      {speciesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4 max-h-32 overflow-y-auto pr-1">
                {speciesData.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs text-gray-400">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="truncate">{getAnimalEmoji(d.name)} {d.name}</span>
                    <span className="font-bold text-gray-500 ml-auto">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Hourly Bar Chart */}
          <div className="card">
            <h3 className="text-white font-semibold text-sm mb-4">Intrusions by Hour of Day</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={summary?.hourly_activity || []} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="hour" tickFormatter={(h) => `${String(h).padStart(2, '0')}:00`} tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
