import React from 'react';

const SLIDER_CONFIG = {
  ml:    { label: 'ML Project',        color: '#6c63ff', textColor: '#a29bfe', min: 6,  max: 30 },
  net:   { label: 'Networking',         color: '#f59e0b', textColor: '#fbbf24', min: 2,  max: 20 },
  learn: { label: 'Legal AI Research',  color: '#22c55e', textColor: '#4ade80', min: 2,  max: 20 },
};

export default function Allocator({ targets, onTargetsChange }) {
  const { ml: mlH, net: netH, learn: learnH } = targets;

  const totalProject = mlH + netH + learnH;
  const totalAll = totalProject + 12;
  const overcommit = totalAll > 50;
  const mlLow = mlH < 10;

  const handleChange = (key, val) => {
    onTargetsChange({ ...targets, [key]: val });
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: '#e8e6f0', fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Weekly Hour Allocator</h2>
        <p style={{ color: '#888', fontSize: 13 }}>
          Set your weekly hour targets. Changes persist automatically and update Tracker progress bars.
        </p>
      </div>

      {/* Warnings */}
      {overcommit && (
        <div style={{
          background: '#ff4d6d22', border: '1px solid #ff6b8a44',
          borderRadius: 8, padding: '10px 14px', marginBottom: 12,
          color: '#ff9eb0', fontSize: 13,
        }}>
          ⚠ Overcommit: {totalAll}h total exceeds 50h/week capacity.
        </div>
      )}
      {mlLow && (
        <div style={{
          background: '#f59e0b22', border: '1px solid #f59e0b44',
          borderRadius: 8, padding: '10px 14px', marginBottom: 12,
          color: '#fbbf24', fontSize: 13,
        }}>
          ⚠ ML underfunded: {mlH}h/week is below the recommended 10h minimum.
        </div>
      )}

      {/* Stacked allocation bar */}
      <div style={{
        background: '#1a1a24', border: '1px solid #2a2a38',
        borderRadius: 12, padding: 16, marginBottom: 20,
      }}>
        <div style={{
          color: '#888', fontSize: 11, marginBottom: 10,
          textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600,
        }}>
          Project split — {totalProject}h / week
        </div>
        <div style={{
          display: 'flex', borderRadius: 6, overflow: 'hidden',
          height: 18, marginBottom: 10, background: '#0f0f13',
        }}>
          {Object.entries(SLIDER_CONFIG).map(([key, cfg]) => {
            const pct = totalProject > 0 ? (targets[key] / totalProject) * 100 : 0;
            return (
              <div
                key={key}
                style={{ width: `${pct}%`, background: cfg.color, transition: 'width 0.2s' }}
                title={`${cfg.label}: ${targets[key]}h`}
              />
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          {Object.entries(SLIDER_CONFIG).map(([key, cfg]) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.color }} />
              <span style={{ color: '#888', fontSize: 11 }}>
                {cfg.label}: <span style={{ color: cfg.textColor, fontWeight: 600 }}>{targets[key]}h</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {Object.entries(SLIDER_CONFIG).map(([key, cfg]) => (
          <div key={key} style={{
            background: '#1a1a24', border: '1px solid #2a2a38',
            borderRadius: 12, padding: 16,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.color }} />
                <span style={{ color: '#e8e6f0', fontSize: 13, fontWeight: 600 }}>{cfg.label}</span>
              </div>
              <span style={{ color: cfg.color, fontSize: 18, fontWeight: 700, fontFamily: 'monospace' }}>
                {targets[key]}h
              </span>
            </div>
            <input
              type="range"
              min={cfg.min}
              max={cfg.max}
              value={targets[key]}
              onChange={e => handleChange(key, Number(e.target.value))}
              style={{ width: '100%', accentColor: cfg.color, cursor: 'pointer', height: 4 }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#555', fontSize: 10, marginTop: 5 }}>
              <span>{cfg.min}h min</span>
              <span>{cfg.max}h max</span>
            </div>
          </div>
        ))}

        {/* Fixed job row */}
        <div style={{
          background: '#1a1a24', border: '1px solid #2a2a38',
          borderRadius: 12, padding: 16, opacity: 0.65,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff6b8a' }} />
              <span style={{ color: '#e8e6f0', fontSize: 13, fontWeight: 600 }}>Part-time Job</span>
              <span style={{ color: '#555', fontSize: 11 }}>(fixed)</span>
            </div>
            <span style={{ color: '#ff9eb0', fontSize: 18, fontWeight: 700, fontFamily: 'monospace' }}>12h</span>
          </div>
        </div>

        {/* Total footer */}
        <div style={{ textAlign: 'right', padding: '6px 0', color: '#555', fontSize: 12 }}>
          Total:{' '}
          <strong style={{ color: overcommit ? '#ff6b8a' : '#e8e6f0', fontSize: 14 }}>{totalAll}h</strong>
          {' '}/ 50h capacity
        </div>
      </div>
    </div>
  );
}
