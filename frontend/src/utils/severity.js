// Severity color and icon mapping
export const SEVERITY_CONFIG = {
  HIGH: {
    label: 'HIGH',
    color: '#ef4444',
    bgClass: 'badge-high',
    borderClass: 'border-l-red-500',
    textClass: 'text-red-400',
    bgOpacity: 'bg-red-500/10',
    emoji: '🔴',
    icon: '⚠',
  },
  MEDIUM: {
    label: 'MEDIUM',
    color: '#f59e0b',
    bgClass: 'badge-medium',
    borderClass: 'border-l-amber-500',
    textClass: 'text-amber-400',
    bgOpacity: 'bg-amber-500/10',
    emoji: '🟡',
    icon: '⚡',
  },
  LOW: {
    label: 'LOW',
    color: '#3b82f6',
    bgClass: 'badge-low',
    borderClass: 'border-l-blue-500',
    textClass: 'text-blue-400',
    bgOpacity: 'bg-blue-500/10',
    emoji: '🔵',
    icon: 'ℹ',
  },
};

export const getSeverityConfig = (severity) =>
  SEVERITY_CONFIG[severity?.toUpperCase()] || SEVERITY_CONFIG.LOW;

// Animal emoji mapping
export const ANIMAL_EMOJI = {
  'Asian Elephant': '🐘',
  'Wild Boar': '🐗',
  'Leopard': '🐆',
  'Tiger': '🐅',
  'Wolf': '🐺',
  'Hyena': '🦁',
  'Spotted Deer': '🦌',
  'Cow': '🐄',
  'Cattle': '🐄',
  'Monkey': '🐒',
  'Canine': '🐕',
  'Dog': '🐕',
};

export const getAnimalEmoji = (name) =>
  ANIMAL_EMOJI[name] || '🐾';
