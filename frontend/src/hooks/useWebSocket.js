import { useEffect, useRef, useCallback } from 'react';
import useStore from '../store/useStore';

const WS_URL = 'ws://localhost:8000/ws';
const MAX_BACKOFF = 30000;

export const useWebSocket = () => {
  const wsRef = useRef(null);
  const reconnectTimeout = useRef(null);
  const retryCount = useRef(0);
  const isMounted = useRef(true);

  const { setWsStatus, handleWsMessage, setSystemStatus } = useStore();

  const connect = useCallback(() => {
    if (!isMounted.current) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setWsStatus(retryCount.current > 0 ? 'RECONNECTING' : 'CONNECTING');

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!isMounted.current) return;
        retryCount.current = 0;
        setWsStatus('CONNECTED');
        setSystemStatus('ONLINE');
        console.log('[WS] Connected to WildGuard backend');
      };

      ws.onmessage = (e) => {
        if (!isMounted.current) return;
        try {
          const msg = JSON.parse(e.data);
          handleWsMessage(msg);
        } catch (err) {
          console.warn('[WS] Parse error:', err);
        }
      };

      ws.onclose = () => {
        if (!isMounted.current) return;
        setWsStatus('DISCONNECTED');
        scheduleReconnect();
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch (err) {
      console.error('[WS] Connection failed:', err);
      scheduleReconnect();
    }
  }, [setWsStatus, handleWsMessage, setSystemStatus]);

  const scheduleReconnect = useCallback(() => {
    if (!isMounted.current) return;
    const backoff = Math.min(1000 * Math.pow(2, retryCount.current), MAX_BACKOFF);
    retryCount.current += 1;
    console.log(`[WS] Reconnecting in ${backoff}ms (attempt ${retryCount.current})`);
    setWsStatus('RECONNECTING');
    reconnectTimeout.current = setTimeout(connect, backoff);
  }, [connect, setWsStatus]);

  useEffect(() => {
    isMounted.current = true;
    connect();

    // Monitor heartbeat — if no heartbeat for 15s, go OFFLINE
    const heartbeatCheck = setInterval(() => {
      const lastHb = useStore.getState().lastHeartbeat;
      if (!lastHb) return;
      const ageMs = Date.now() - new Date(lastHb).getTime();
      if (ageMs > 15000) {
        useStore.getState().setSystemStatus('OFFLINE');
      }
    }, 5000);

    return () => {
      isMounted.current = false;
      clearTimeout(reconnectTimeout.current);
      clearInterval(heartbeatCheck);
      wsRef.current?.close();
    };
  }, [connect]);

  return useStore((s) => s.wsStatus);
};

export default useWebSocket;
