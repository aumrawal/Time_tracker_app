export const PROJECTS = [
  { id: 'ml',    label: 'ML Project',        color: '#6c63ff', light: '#6c63ff22', border: '#6c63ff55', textColor: '#a29bfe' },
  { id: 'net',   label: 'Networking',         color: '#f59e0b', light: '#f59e0b22', border: '#f59e0b44', textColor: '#fbbf24' },
  { id: 'learn', label: 'Legal AI Research',  color: '#22c55e', light: '#22c55e22', border: '#22c55e44', textColor: '#4ade80' },
  { id: 'job',   label: 'Part-time Job',      color: '#ff6b8a', light: '#ff4d6d22', border: '#ff6b8a44', textColor: '#ff9eb0' },
  { id: 'rest',  label: 'Rest / Buffer',      color: '#2a2a38', light: '#1e1e28',   border: '#2a2a38',   textColor: '#555'   },
];

export const TRACKER_PROJECTS = PROJECTS.filter(p => p.id !== 'rest');

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SLOTS = [
  { id: 'morning',   label: 'Morning',   time: '10am–1pm' },
  { id: 'afternoon', label: 'Afternoon', time: '1–5pm'    },
  { id: 'evening',   label: 'Evening',   time: '5–9pm'    },
  { id: 'night',     label: 'Night',     time: '9pm–1am'  },
];

// Weekly schedule grid: SCHEDULE[slotId][day] = projectId
export const SCHEDULE = {
  morning: {
    Mon: 'ml',    Tue: 'ml',    Wed: 'ml',    Thu: 'ml',    Fri: 'learn', Sat: 'rest', Sun: 'rest',
  },
  afternoon: {
    Mon: 'net',   Tue: 'learn', Wed: 'job',   Thu: 'net',   Fri: 'job',   Sat: 'job',  Sun: 'rest',
  },
  evening: {
    Mon: 'ml',    Tue: 'ml',    Wed: 'learn', Thu: 'ml',    Fri: 'ml',    Sat: 'rest', Sun: 'rest',
  },
  night: {
    Mon: 'rest',  Tue: 'net',   Wed: 'ml',    Thu: 'learn', Fri: 'rest',  Sat: 'rest', Sun: 'rest',
  },
};

export const PRIORITIES = [
  {
    rank: 1,
    label: 'ML Project',
    badge: 'CRITICAL',
    badgeColor: '#6c63ff',
    description: 'Deep work blocks every weekday. Minimum 3h/day. Non-negotiable.',
  },
  {
    rank: 2,
    label: 'Legal AI Research',
    badge: 'HIGH',
    badgeColor: '#22c55e',
    description: 'Research + writing. 2 dedicated sessions per week minimum.',
  },
  {
    rank: 3,
    label: 'Networking',
    badge: 'MEDIUM',
    badgeColor: '#f59e0b',
    description: 'Outreach + calls. Time-box to 2h/day max. Don\'t let it expand.',
  },
  {
    rank: 4,
    label: 'Part-time Job',
    badge: 'FIXED',
    badgeColor: '#ff6b8a',
    description: 'Scheduled shifts only. Do not let it bleed into project time.',
  },
];

export const PRINCIPLES = [
  { boldPhrase: 'ML is the anchor.',           rest: ' Schedule everything else around it.' },
  { boldPhrase: 'Time-box ruthlessly.',         rest: ' Networking gets 2h max per day.' },
  { boldPhrase: 'Single-task.',                 rest: ' One project per session, no switching mid-block.' },
  { boldPhrase: 'Protect the night block.',     rest: ' 9pm–1am is deep work only.' },
  { boldPhrase: 'Weekly review every Sunday.',  rest: ' Check actuals vs targets in Allocator.' },
  { boldPhrase: 'If in doubt, do ML.',          rest: ' It has the highest long-term leverage.' },
];
