import React, { useState, useEffect } from 'react';
import TimeTracker from './components/TimeTracker.jsx';
import Priorities from './components/Priorities.jsx';
import Schedule from './components/Schedule.jsx';
import Allocator from './components/Allocator.jsx';
import Strategy from './components/Strategy.jsx';

const TABS = [
  { id: 'tracker',    label: '⏱ Tracker'  },
  { id: 'priorities', label: 'Priorities'  },
  { id: 'schedule',   label: 'Schedule'    },
  { id: 'allocator',  label: 'Allocator'   },
  { id: 'strategy',   label: 'Strategy'    },
];

const DEFAULT_TARGETS = { ml: 18, net: 8, learn: 8 };

export default function App() {
  const [activeTab, setActiveTab] = useState('tracker');
  const [weeklyTargets, setWeeklyTargets] = useState(DEFAULT_TARGETS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function init() {
      const today = new Date().toISOString().slice(0, 10);
      const lastReset = await window.store.get('lastResetDate');

      if (lastReset !== today) {
        await window.store.set('elapsed', { ml: 0, net: 0, learn: 0, job: 0 });
        await window.store.set('lastResetDate', today);
      }

      const stored = await window.store.get('weeklyTargets');
      if (stored) setWeeklyTargets(stored);

      setReady(true);
    }
    init();
  }, []);

  const handleTargetsChange = async (targets) => {
    setWeeklyTargets(targets);
    await window.store.set('weeklyTargets', targets);
  };

  if (!ready) return null;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: '#0f0f13',
      color: '#e8e6f0',
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      userSelect: 'none',
    }}>
      {/* macOS traffic-light spacer */}
      <div style={{ height: 28, WebkitAppRegion: 'drag', flexShrink: 0 }} />

      {/* Tab bar */}
      <div style={{
        display: 'flex',
        gap: 2,
        padding: '0 16px',
        borderBottom: '1px solid #2a2a38',
        flexShrink: 0,
      }}>
        {TABS.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: isActive ? '#1a1a24' : 'transparent',
                color: isActive ? '#e8e6f0' : '#888',
                border: 'none',
                borderBottom: isActive ? '2px solid #6c63ff' : '2px solid transparent',
                padding: '9px 16px',
                cursor: 'pointer',
                fontSize: 13,
                fontFamily: 'inherit',
                borderRadius: '8px 8px 0 0',
                transition: 'color 0.15s',
                WebkitAppRegion: 'no-drag',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
        {activeTab === 'tracker'    && <TimeTracker weeklyTargets={weeklyTargets} />}
        {activeTab === 'priorities' && <Priorities />}
        {activeTab === 'schedule'   && <Schedule />}
        {activeTab === 'allocator'  && <Allocator targets={weeklyTargets} onTargetsChange={handleTargetsChange} />}
        {activeTab === 'strategy'   && <Strategy />}
      </div>
    </div>
  );
}
