import { create } from 'zustand';

const MAX_LIVE_EVENTS = 20;
const MAX_DETECTIONS = 100;

const useStore = create((set, get) => ({
  // State
  detections: [],
  liveEvents: [],
  systemStatus: 'CONNECTING', // 'CONNECTING' | 'ONLINE' | 'OFFLINE'
  activeAlert: null,          // { severity, animal_name, location, confidence, id } | null
  analytics: null,
  wsStatus: 'DISCONNECTED',   // 'CONNECTING' | 'CONNECTED' | 'DISCONNECTED' | 'RECONNECTING'
  lastHeartbeat: null,

  // Actions
  addDetection: (detection) =>
    set((state) => ({
      detections: [detection, ...state.detections].slice(0, MAX_DETECTIONS),
    })),

  addLiveEvent: (event) =>
    set((state) => ({
      liveEvents: [event, ...state.liveEvents].slice(0, MAX_LIVE_EVENTS),
    })),

  setDetections: (detections) => set({ detections }),

  setSystemStatus: (status) => set({ systemStatus: status }),

  setWsStatus: (wsStatus) => set({ wsStatus }),

  setLastHeartbeat: (ts) => set({ lastHeartbeat: ts }),

  triggerAlert: (alert) => set({ activeAlert: alert }),

  dismissAlert: () => set({ activeAlert: null }),

  setAnalytics: (analytics) => set({ analytics }),

  // Process incoming WebSocket message
  handleWsMessage: (msg) => {
    const { event, data } = msg;

    if (event === 'new_detection') {
      // Add to detections list
      get().addDetection(data);

      // Add to live feed
      get().addLiveEvent({ ...data, eventType: 'detection', receivedAt: new Date().toISOString() });

      // Trigger alert banner for HIGH/MEDIUM
      if (data.severity === 'HIGH') {
        get().triggerAlert({
          severity: 'HIGH',
          animal_name: data.animal_name,
          location: data.location,
          confidence: data.confidence,
          id: data.id,
        });
        // Auto-dismiss after configured seconds (default 10s)
        const dismissMs = parseInt(localStorage.getItem('wg_dismiss_timer') || '10') * 1000;
        if (dismissMs > 0) {
          setTimeout(() => get().dismissAlert(), dismissMs);
        }
      } else if (data.severity === 'MEDIUM') {
        get().triggerAlert({
          severity: 'MEDIUM',
          animal_name: data.animal_name,
          location: data.location,
          confidence: data.confidence,
          id: data.id,
        });
        setTimeout(() => get().dismissAlert(), 8000);
      }
    }

    if (event === 'system_alert') {
      get().setSystemStatus('OFFLINE');
      get().addLiveEvent({ ...data, eventType: 'system_alert', receivedAt: new Date().toISOString() });
    }

    if (event === 'heartbeat_ack') {
      get().setLastHeartbeat(data.timestamp);
      get().setSystemStatus('ONLINE');
    }
  },
}));

export default useStore;
