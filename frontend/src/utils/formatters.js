// Date and number formatting utilities

/**
 * Format ISO datetime string to human-readable form
 */
export const formatDateTime = (isoStr) => {
  if (!isoStr) return '--';
  const d = new Date(isoStr);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
};

/**
 * Format to short time only HH:MM:SS
 */
export const formatTime = (isoStr) => {
  if (!isoStr) return '--';
  const d = new Date(isoStr);
  return d.toLocaleTimeString('en-IN', { hour12: false });
};

/**
 * Format to short date only
 */
export const formatDate = (isoStr) => {
  if (!isoStr) return '--';
  const d = new Date(isoStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

/**
 * Format float confidence to percentage string
 */
export const formatConfidence = (conf) => {
  if (conf === null || conf === undefined) return '--';
  return `${(conf * 100).toFixed(0)}%`;
};

/**
 * Format seconds to HH:MM:SS
 */
export const formatUptime = (seconds) => {
  if (!seconds && seconds !== 0) return '--:--:--';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
};

/**
 * Format hour number to "HH:00 - HH+1:00"
 */
export const formatHourRange = (hour) => {
  if (hour === null || hour === undefined) return '--';
  const h = String(hour).padStart(2, '0');
  const h2 = String((hour + 1) % 24).padStart(2, '0');
  return `${h}:00 – ${h2}:00`;
};

/**
 * Relative time: "2 minutes ago"
 */
export const formatRelative = (isoStr) => {
  if (!isoStr) return '--';
  const diff = (Date.now() - new Date(isoStr).getTime()) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};
