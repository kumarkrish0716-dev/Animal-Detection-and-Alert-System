import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import useWebSocket from './hooks/useWebSocket';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import AlertBanner from './components/alerts/AlertBanner';
import Overview from './pages/Overview';
import Detections from './pages/Detections';
import Analytics from './pages/Analytics';
import Emergency from './pages/Emergency';
import Settings from './pages/Settings';

function App() {
  // Initialize WebSocket listener
  useWebSocket();

  return (
    <Router>
      <div className="min-h-screen bg-[#0a0f1e] text-[#f9fafb]">
        {/* Sidebar Layout */}
        <Sidebar />

        {/* Content Wrapper */}
        <div className="lg:pl-64 flex flex-col min-h-screen">
          {/* Top Navbar */}
          <Navbar />

          {/* Alert Banner Container */}
          <AlertBanner />

          {/* Main View Area */}
          <main className="flex-1 px-4 lg:px-8 py-8 mt-16 overflow-x-hidden">
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/detections" element={<Detections />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/emergency" element={<Emergency />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;