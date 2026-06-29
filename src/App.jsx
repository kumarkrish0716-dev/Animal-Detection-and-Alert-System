import React, { useState, useEffect, useRef, useCallback } from 'react';

const SERVER_IP = "localhost";

const App = () => {
  const [status, setStatus] = useState('offline');
  const [uptime, setUptime] = useState(0);
  const [stats, setStats] = useState({
    total_detections: 0,
    top_species: '--',
    peak_hour: '--',
    hourly: []
  });
  const [alerts, setAlerts] = useState([]);
  const [liveEvents, setLiveEvents] = useState([]);
  const wsRef = useRef(null);

  const formatUptime = (seconds) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`http://${SERVER_IP}:8000/stats`);
      if (!res.ok) throw new Error('fail');
      const data = await res.json();
      setStats(data);
      setStatus('online');
      setUptime(data.uptime_seconds || 0);
    } catch (e) {
      setStatus('offline');
    }
  }, []);

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await fetch(`http://${SERVER_IP}:8000/alerts`);
      if (!res.ok) throw new Error('fail');
      const data = await res.json();
      setAlerts(data);
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    const connectWs = () => {
      const ws = new WebSocket(`ws://${SERVER_IP}:8000/ws`);
      wsRef.current = ws;

      ws.onopen = () => setStatus('online');

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          setLiveEvents(prev => [payload, ...prev].slice(0, 15));
          setAlerts(prev => [payload, ...prev].slice(0, 12));
          fetchStats();
        } catch (e) {}
      };

      ws.onclose = () => {
        setStatus('offline');
        setTimeout(connectWs, 3000);
      };

      ws.onerror = () => setStatus('offline');
    };

    connectWs();

    const iv = setInterval(fetchStats, 5000);
    fetchStats();
    fetchAlerts();

    return () => {
      clearInterval(iv);
      if (wsRef.current) wsRef.current.close();
    };
  }, [fetchStats, fetchAlerts]);

  useEffect(() => {
    const t = setInterval(() => setUptime(u => u + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const getImageSrc = (img) => {
    if (!img) return null;
    if (img.startsWith('data:')) return img;
    return `data:image/jpeg;base64,${img}`;
  };

  const maxHourly = Math.max(...stats.hourly.map(h => h.count), 1);

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">🐾</span>
          <div className="logo-text">
            <h1>&lt;.WildGuard &gt;</h1>
            <p className="subtitle">WILDLIFE MONITORING SYSTEM</p>
          </div>
        </div>
        <nav>
          <ul className="nav-links">
            <li><a href="#" className="active">Overview</a></li>
            <li><a href="#">Detections</a></li>
            <li><a href="#">Emergency</a></li>
            <li><a href="#">Support</a></li>
          </ul>
        </nav>
        <div className={`status-badge ${status}`}>
          <span className="status-dot"></span>
          {status === 'online' ? 'SYSTEM ONLINE' : 'OFFLINE / POTENTIAL TAMPER'}
        </div>
      </header>

      <main className="container">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">SYSTEM UPTIME</div>
            <div className="stat-value">{formatUptime(uptime)}</div>
            <div className="stat-sublabel">hh:mm:ss</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">TOTAL DETECTIONS</div>
            <div className="stat-value highlight">{stats.total_detections}</div>
            <div className="stat-sublabel">all time</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">PEAK HOUR</div>
            <div className="stat-value">{stats.peak_hour}</div>
            <div className="stat-sublabel">highest activity</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">TOP SPECIES</div>
            <div className="stat-value">{stats.top_species}</div>
            <div className="stat-sublabel">most frequent</div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="panel">
            <h2>Hourly Activity</h2>
            <p className="panel-subtitle">Detection frequency across 24 hours</p>
            <div className="chart">
              {stats.hourly.map((h) => (
                <div key={h.hour} className="bar-wrapper">
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ height: `${(h.count / maxHourly) * 100}%` }}
                    ></div>
                  </div>
                  <span className="bar-label">{h.hour.toString().padStart(2, '0')}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <h2>Live Feed</h2>
            <p className="panel-subtitle">Real-time event stream</p>
            <div className="live-feed">
              {liveEvents.length === 0 ? (
                <div className="empty-state">Waiting for target animals...</div>
              ) : (
                liveEvents.map((ev, idx) => (
                  <div key={idx} className="live-event">
                    <span className="event-time">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="event-species">{ev.species}</span>
                    <span className="event-conf">{(ev.confidence * 100).toFixed(0)}%</span>
                    <span className="event-loc">{ev.location}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="recent-section">
          <div className="section-header">
            <h2>Recent Detections</h2>
            <button className="view-all" onClick={fetchAlerts}>Refresh ↻</button>
          </div>
          <div className="detections-grid">
            {alerts.length === 0 ? (
              <p className="empty-state">
                No target animals detected yet. Ensure the edge camera is running.
              </p>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className="detection-card">
                  {alert.image ? (
                    <img
                      src={getImageSrc(alert.image)}
                      alt={alert.species}
                      className="detection-img"
                    />
                  ) : (
                    <div className="detection-img placeholder">No Image</div>
                  )}
                  <div className="detection-info">
                    <h3>{alert.species}</h3>
                    <p>Confidence: {(alert.confidence * 100).toFixed(1)}%</p>
                    <p>Location: {alert.location}</p>
                    <p className="detection-time">
                      {new Date(alert.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;