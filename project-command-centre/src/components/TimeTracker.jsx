import React, { useState, useEffect, useRef } from 'react';
import { TRACKER_PROJECTS } from '../data/constants.js';

const DEFAULT_ELAPSED = { ml: 0, net: 0, learn: 0, job: 0 };

function fmtHMS(s) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function fmtHM(s) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function TimeTracker({ weeklyTargets }) {
  const [elapsed, setElapsed] = useState(DEFAULT_ELAPSED);
  const [activeId, setActiveId] = useState(null);
  const [clockInTime, setClockInTime] = useState(null);
  const [sessionLog, setSessionLog] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Refs prevent stale closures in async callbacks and interval
  const elapsedRef = useRef(DEFAULT_ELAPSED);
  const sessionLogRef = useRef([]);
  // These two are set together on every clock-in
  const elapsedAtClockInRef = useRef(0);   // elapsed[id] at the moment of clock-in
  const clockInTimestampRef = useRef(null); // Date.now() at clock-in — used for wall-clock duration

  useEffect(() => { elapsedRef.current = elapsed; }, [elapsed]);
  useEffect(() => { sessionLogRef.current = sessionLog; }, [sessionLog]);

  useEffect(() => {
    async function load() {
      const storedElapsed = await window.store.get('elapsed');
      const storedLog = await window.store.get('sessionLog');
      if (storedElapsed) {
        setElapsed(storedElapsed);
        elapsedRef.current = storedElapsed;
      }
      if (storedLog) {
        setSessionLog(storedLog);
        sessionLogRef.current = storedLog;
      }
      setLoaded(true);
    }
    load();
  }, []);

  // Ticker — computes elapsed from wall-clock reference so missed ticks don't cause drift
  useEffect(() => {
    if (!activeId) return;
    const interval = setInterval(() => {
      const wallSec = Math.floor((Date.now() - clockInTimestampRef.current) / 1000);
      setElapsed(prev => {
        const next = { ...prev, [activeId]: elapsedAtClockInRef.current + wallSec };
        elapsedRef.current = next;
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeId]);

  // Computes the true final elapsed for `id` from the wall-clock timestamp,
  // persists it, and appends a session entry. Safe against stale closures.
  const doClockOut = async (id, startHHMM) => {
    const endHHMM = nowHHMM();
    const wallSec = Math.floor((Date.now() - (clockInTimestampRef.current || Date.now())) / 1000);
    const finalForId = elapsedAtClockInRef.current + wallSec;
    const duration = wallSec;

    const currentElapsed = { ...elapsedRef.current, [id]: finalForId };
    elapsedRef.current = currentElapsed;
    setElapsed(currentElapsed);
    await window.store.set('elapsed', currentElapsed);

    const proj = TRACKER_PROJECTS.find(p => p.id === id);
    const entry = {
      id,
      label: proj.label,
      color: proj.color,
      textColor: proj.textColor,
      start: startHHMM,
      end: endHHMM,
      date: todayISO(),
      duration,
    };

    const newLog = [entry, ...sessionLogRef.current].slice(0, 100);
    setSessionLog(newLog);
    sessionLogRef.current = newLog;
    await window.store.set('sessionLog', newLog);
  };

  const handleClockIn = async (id) => {
    if (activeId === id) return;

    if (activeId) {
      await doClockOut(activeId, clockInTime);
    }

    setActiveId(id);
    setClockInTime(nowHHMM());
    // Capture baseline and wall-clock start for the new session
    elapsedAtClockInRef.current = elapsedRef.current[id] || 0;
    clockInTimestampRef.current = Date.now();
  };

  const handleClockOut = async () => {
    if (!activeId) return;
    await doClockOut(activeId, clockInTime);
    setActiveId(null);
    setClockInTime(null);
  };

  const handleReset = async (id) => {
    if (activeId === id) {
      setActiveId(null);
      setClockInTime(null);
    }
    setElapsed(prev => {
      const next = { ...prev, [id]: 0 };
      elapsedRef.current = next;
      window.store.set('elapsed', next);
      return next;
    });
  };

  const handleClearLog = async () => {
    setSessionLog([]);
    sessionLogRef.current = [];
    await window.store.set('sessionLog', []);
  };

  const targets = {
    ml:    (weeklyTargets?.ml    ?? 18) * 3600,
    net:   (weeklyTargets?.net   ?? 8)  * 3600,
    learn: (weeklyTargets?.learn ?? 8)  * 3600,
    job:   12 * 3600,
  };

  const totalElapsed = Object.values(elapsed).reduce((a, b) => a + b, 0);
  const activeProj = activeId ? TRACKER_PROJECTS.find(p => p.id === activeId) : null;

  if (!loaded) return null;

  return (
    <div>
      <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>

      {/* Active session banner */}
      {activeProj && (
        <div style={{
          background: activeProj.light,
          border: `1px solid ${activeProj.border}`,
          borderRadius: 12,
          padding: '12px 16px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <span style={{
            width: 10, height: 10, borderRadius: '50%',
            background: activeProj.color,
            animation: 'blink 1.2s infinite',
            flexShrink: 0,
          }} />
          <span style={{ color: activeProj.textColor, fontWeight: 600, fontSize: 14 }}>
            {activeProj.label}
          </span>
          <span style={{ fontFamily: 'monospace', fontSize: 20, color: '#e8e6f0', flex: 1 }}>
            {fmtHMS(elapsed[activeId] || 0)}
          </span>
          <button
            onClick={handleClockOut}
            style={{
              background: activeProj.color,
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              padding: '6px 16px',
              cursor: 'pointer',
              fontSize: 13,
              fontFamily: 'inherit',
              fontWeight: 600,
            }}
          >
            Clock Out
          </button>
        </div>
      )}

      {/* 2×2 project card grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 12,
        marginBottom: 20,
      }}>
        {TRACKER_PROJECTS.map(proj => {
          const secs = elapsed[proj.id] || 0;
          const target = targets[proj.id];
          const pct = Math.min(100, (secs / target) * 100);
          const met = secs >= target;
          const isActive = activeId === proj.id;

          return (
            <div key={proj.id} style={{
              background: '#1a1a24',
              border: `1px solid ${isActive ? proj.border : '#2a2a38'}`,
              borderRadius: 12,
              padding: 16,
              transition: 'border-color 0.2s',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: proj.color,
                    opacity: isActive ? 1 : 0.5,
                  }} />
                  <span style={{ color: proj.textColor, fontWeight: 600, fontSize: 13 }}>
                    {proj.label}
                  </span>
                </div>
                <button
                  onClick={() => handleReset(proj.id)}
                  title="Reset timer"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#555',
                    cursor: 'pointer',
                    fontSize: 15,
                    lineHeight: 1,
                    padding: '0 2px',
                  }}
                >
                  ↺
                </button>
              </div>

              <div style={{ fontFamily: 'monospace', fontSize: 24, color: '#e8e6f0', marginBottom: 10 }}>
                {fmtHMS(secs)}
              </div>

              <div style={{ background: '#0f0f13', borderRadius: 4, height: 6, marginBottom: 8, overflow: 'hidden' }}>
                <div style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: met ? '#22c55e' : proj.color,
                  borderRadius: 4,
                  transition: 'width 0.5s',
                }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#555', fontSize: 11 }}>
                  {fmtHM(secs)} / {Math.round(target / 3600)}h target
                  {met && <span style={{ color: '#22c55e', marginLeft: 4 }}>✓</span>}
                </span>
                <button
                  onClick={() => handleClockIn(proj.id)}
                  disabled={isActive}
                  style={{
                    background: isActive ? proj.color : 'transparent',
                    color: isActive ? '#fff' : proj.textColor,
                    border: `1px solid ${proj.border}`,
                    borderRadius: 8,
                    padding: '4px 12px',
                    cursor: isActive ? 'default' : 'pointer',
                    fontSize: 12,
                    fontFamily: 'inherit',
                    fontWeight: 600,
                    opacity: isActive ? 0.9 : 1,
                  }}
                >
                  {isActive ? 'Running…' : 'Clock In'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Daily total stacked bar */}
      <div style={{
        background: '#1a1a24',
        border: '1px solid #2a2a38',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
      }}>
        <div style={{
          color: '#888', fontSize: 11, marginBottom: 10,
          fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1,
        }}>
          Today — {fmtHM(totalElapsed)}
        </div>
        <div style={{
          display: 'flex', borderRadius: 6, overflow: 'hidden',
          height: 14, marginBottom: 12, background: '#0f0f13',
        }}>
          {TRACKER_PROJECTS.map(proj => {
            const pct = totalElapsed > 0 ? ((elapsed[proj.id] || 0) / totalElapsed) * 100 : 0;
            return pct > 0.5 ? (
              <div
                key={proj.id}
                style={{ width: `${pct}%`, background: proj.color }}
                title={`${proj.label}: ${fmtHM(elapsed[proj.id] || 0)}`}
              />
            ) : null;
          })}
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {TRACKER_PROJECTS.map(proj => (
            <div key={proj.id} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: proj.color, flexShrink: 0 }} />
              <span style={{ color: '#888', fontSize: 11 }}>
                {proj.label}: <span style={{ color: '#e8e6f0' }}>{fmtHM(elapsed[proj.id] || 0)}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Session log */}
      <div style={{
        background: '#1a1a24',
        border: '1px solid #2a2a38',
        borderRadius: 12,
        padding: 16,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{
            color: '#888', fontSize: 11,
            fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1,
          }}>
            Session Log
          </span>
          {sessionLog.length > 0 && (
            <button
              onClick={handleClearLog}
              style={{
                background: 'transparent',
                border: '1px solid #2a2a38',
                color: '#555',
                borderRadius: 6,
                padding: '3px 10px',
                cursor: 'pointer',
                fontSize: 11,
                fontFamily: 'inherit',
              }}
            >
              Clear all
            </button>
          )}
        </div>

        {sessionLog.length === 0 ? (
          <div style={{ color: '#555', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>
            No sessions yet. Clock in to start tracking.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
            {sessionLog.map((entry, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 10px',
                background: '#0f0f13',
                borderRadius: 8,
                borderLeft: `3px solid ${entry.color}`,
              }}>
                <span style={{ color: entry.textColor, fontSize: 12, fontWeight: 600, minWidth: 115, flexShrink: 0 }}>
                  {entry.label}
                </span>
                <span style={{ color: '#555', fontSize: 11, flex: 1 }}>
                  {entry.start} → {entry.end}
                </span>
                <span style={{ color: '#e8e6f0', fontSize: 11, fontFamily: 'monospace', flexShrink: 0 }}>
                  {fmtHM(entry.duration)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
