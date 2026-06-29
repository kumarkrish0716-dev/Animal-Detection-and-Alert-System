import { useEffect, useState } from 'react';
import { fetchDetection } from '../../services/api';
import { formatDateTime, formatConfidence } from '../../utils/formatters';
import { getSeverityConfig, getAnimalEmoji } from '../../utils/severity';

const DetectionModal = ({ detectionId, onClose }) => {
  const [detection, setDetection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!detectionId) return;
    setLoading(true);
    fetchDetection(detectionId)
      .then((data) => {
        setDetection(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load detection details');
        setLoading(false);
      });
  }, [detectionId]);

  if (!detectionId) return null;

  return (
    <div className="fixed inset-0 bg-[#0a0f1e]/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-[#111827] border border-[#1f2937] rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl relative">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1f2937] flex items-center justify-between">
          <h3 className="text-white font-bold text-lg">Detection Details</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-xl transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-gray-500 text-xs font-mono">Loading telemetry...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-400 text-sm mb-2">⚠ {error}</p>
              <button onClick={onClose} className="btn-ghost text-xs">Close</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left: Image / Placeholder */}
              <div className="flex flex-col gap-3">
                <div className="aspect-video bg-[#0a0f1e] border border-[#1f2937] rounded-lg overflow-hidden flex items-center justify-center relative">
                  {detection.image_base64 ? (
                    <img
                      src={`data:image/jpeg;base64,${detection.image_base64}`}
                      alt={detection.animal_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-center p-4">
                      <span className="text-4xl mb-2">{getAnimalEmoji(detection.animal_name)}</span>
                      <span className="text-gray-600 text-xs font-mono">No Frame Captured</span>
                    </div>
                  )}
                </div>

                {/* Map Placeholder */}
                <div className="bg-[#0a0f1e] border border-[#1f2937] rounded-lg p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-lg">
                    🗺
                  </div>
                  <div>
                    <div className="text-white text-xs font-semibold">Location Map Pin</div>
                    <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                      Zone: {detection.location}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Telemetry Details */}
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Species</label>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-2xl">{getAnimalEmoji(detection.animal_name)}</span>
                    <span className="text-white font-bold text-lg">{detection.animal_name}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Confidence</label>
                    <div className="text-emerald-400 font-bold font-mono text-base mt-1">
                      {formatConfidence(detection.confidence)}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Severity</label>
                    <div className="mt-1">
                      <span className={getSeverityConfig(detection.severity).bgClass}>
                        {detection.severity}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Timestamp</label>
                  <div className="text-gray-300 font-mono text-xs mt-1">
                    {formatDateTime(detection.timestamp)}
                  </div>
                </div>

                <div className="bg-[#0a0f1e] border border-[#1f2937] rounded-lg p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Arduino Deterrent Triggered</span>
                    <span className={`font-bold ${detection.alert_triggered ? 'text-red-400' : 'text-gray-500'}`}>
                      {detection.alert_triggered ? '🔔 YES (Buzzer/LED)' : '✕ NO'}
                    </span>
                  </div>
                  {detection.alert_triggered && (
                    <p className="text-[10px] text-gray-500 mt-1">
                      Active deterrent signal emitted to Pin 13 (buzzer) and Pin 2 (strobe).
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DetectionModal;
