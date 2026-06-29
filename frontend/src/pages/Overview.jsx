import { useEffect, useState } from 'react';
import useStore from '../store/useStore';
import { fetchAnalyticsSummary, fetchDetections } from '../services/api';
import StatsCards from '../components/dashboard/StatsCards';
import HourlyActivityChart from '../components/dashboard/HourlyActivityChart';
import SpeciesBreakdownChart from '../components/dashboard/SpeciesBreakdownChart';
import LiveFeed from '../components/dashboard/LiveFeed';
import RecentDetections from '../components/dashboard/RecentDetections';

const Overview = () => {
  const [analytics, setAnalyticsState] = useState(null);
  const [loading, setLoading] = useState(true);
  const { detections, setDetections } = useStore();

  useEffect(() => {
    const loadData = async () => {
      try {
        const summary = await fetchAnalyticsSummary();
        setAnalyticsState(summary);
        
        const list = await fetchDetections({ limit: 10 });
        setDetections(list.items);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [setDetections]);

  // Listen to live updates in store to update total counts locally
  const liveCount = detections.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">System Overview</h1>
        <p className="text-gray-500 text-xs mt-1">
          Real-time telemetry from edge nodes and active deterrent systems.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 text-sm font-mono">Connecting to edge network...</p>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <StatsCards analytics={analytics} />

          {/* Charts & Live Feed Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 space-y-6">
              <HourlyActivityChart data={analytics?.hourly_activity || []} />
            </div>
            <div>
              <LiveFeed />
            </div>
          </div>

          {/* Bottom Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <RecentDetections detections={detections} />
            </div>
            <div>
              <SpeciesBreakdownChart data={analytics?.species_breakdown || {}} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Overview;
