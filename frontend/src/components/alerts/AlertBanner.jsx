import { useEffect } from 'react';
import useStore from '../../store/useStore';
import { formatConfidence } from '../../utils/formatters';
import { getAnimalEmoji } from '../../utils/severity';

// Play a 880Hz beep via Web Audio API
const playBeep = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.type = 'sine';
    oscillator.frequency.value = 880;
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.3);
  } catch {}
};

const AlertBanner = () => {
  const { activeAlert, dismissAlert } = useStore();

  useEffect(() => {
    if (!activeAlert) return;
    // Play beep for HIGH severity if sound enabled
    const soundEnabled = localStorage.getItem('wg_alert_sound') !== 'false';
    if (activeAlert.severity === 'HIGH' && soundEnabled) {
      playBeep();
    }
  }, [activeAlert?.id]);

  if (!activeAlert) return null;

  const isHigh = activeAlert.severity === 'HIGH';
  const emoji = getAnimalEmoji(activeAlert.animal_name);

  return (
    <div
      className={`fixed top-16 left-0 lg:left-64 right-0 z-50 ${
        isHigh ? 'alert-pulse bg-red-600' : 'bg-amber-600'
      }`}
    >
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <span className="text-xl">{isHigh ? '⚠' : '⚡'}</span>
          <span className="text-white font-bold text-sm">
            {isHigh ? 'CRITICAL ALERT' : 'WARNING'} —{' '}
            {emoji} {activeAlert.animal_name} detected at {activeAlert.location}{' '}
            ({formatConfidence(activeAlert.confidence)} confidence)
          </span>
        </div>
        <button
          onClick={dismissAlert}
          className="text-white/70 hover:text-white text-xl leading-none ml-4 transition-colors"
          aria-label="Dismiss alert"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default AlertBanner;
