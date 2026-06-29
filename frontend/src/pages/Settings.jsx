import { useState, useEffect } from 'react';
import SystemStatus from '../components/alerts/SystemStatus';

const Settings = () => {
  const [nodeId, setNodeId] = useState(() => localStorage.getItem('wg_node_id') || 'edge-node-01');
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('wg_alert_sound') !== 'false');
  const [dismissTimer, setDismissTimer] = useState(() => localStorage.getItem('wg_dismiss_timer') || '10');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('wg_node_id', nodeId);
    localStorage.setItem('wg_alert_sound', String(soundEnabled));
    localStorage.setItem('wg_dismiss_timer', dismissTimer);

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">System Settings</h1>
        <p className="text-gray-500 text-xs mt-1">
          Configure edge node parameters, alert thresholds, and dashboard preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Configuration Form */}
        <div className="md:col-span-2 card">
          <h3 className="text-white font-semibold text-base mb-4">Dashboard Preferences</h3>

          {saved && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold px-4 py-2.5 rounded-lg mb-4">
              ✓ Settings saved successfully!
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            {/* Confidence Threshold (Static Display Only) */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs text-gray-400 font-semibold">Edge Confidence Threshold</label>
                <span className="text-xs font-mono text-emerald-400 font-bold">0.75 (Fixed)</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.0"
                step="0.05"
                value="0.75"
                disabled
                className="w-full accent-emerald-500 opacity-50 cursor-not-allowed"
              />
              <p className="text-[10px] text-gray-600">
                Determined by YOLOv8n hardware stream configuration. Cannot be modified from client.
              </p>
            </div>

            {/* Node ID */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Active Node ID</label>
              <input
                type="text"
                className="input w-full"
                value={nodeId}
                onChange={(e) => setNodeId(e.target.value)}
                placeholder="e.g. edge-node-01"
                required
              />
            </div>

            {/* Dismiss Timer */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold">Auto-Dismiss Alert Banner</label>
              <select
                className="input w-full"
                value={dismissTimer}
                onChange={(e) => setDismissTimer(e.target.value)}
              >
                <option value="5">5 Seconds</option>
                <option value="10">10 Seconds</option>
                <option value="30">30 Seconds</option>
                <option value="0">Never (Manual Dismiss)</option>
              </select>
            </div>

            {/* Alert Sound Toggle */}
            <div className="flex items-center justify-between p-3 bg-[#0a0f1e] border border-[#1f2937] rounded-lg">
              <div>
                <div className="text-xs font-semibold text-white">Audio Alerts</div>
                <div className="text-[10px] text-gray-500 mt-0.5">Play sound on critical detections</div>
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${
                  soundEnabled ? 'bg-emerald-500' : 'bg-[#111827]'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                    soundEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <button type="submit" className="btn-primary w-full md:w-auto">
              Save Changes
            </button>
          </form>
        </div>

        {/* Right: Node Status Info */}
        <div className="space-y-4">
          <SystemStatus />

          <div className="card text-xs space-y-2.5">
            <h4 className="text-white font-bold">Node Telemetry</h4>
            <div className="flex justify-between">
              <span className="text-gray-500">Hardware Node:</span>
              <span className="font-mono text-gray-300">Arduino Uno</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Serial Rate:</span>
              <span className="font-mono text-gray-300">9600 Baud</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Deterrent Pins:</span>
              <span className="font-mono text-gray-300">Pin 13, Pin 2</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Model Engine:</span>
              <span className="font-mono text-gray-300">YOLOv8n.pt</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
