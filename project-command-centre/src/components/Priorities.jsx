import React from 'react';
import { PRIORITIES } from '../data/constants.js';

export default function Priorities() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: '#e8e6f0', fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Priority Stack</h2>
        <p style={{ color: '#888', fontSize: 13, lineHeight: 1.5 }}>
          When two tasks compete, always pick the higher-ranked one — unless the lower has a hard deadline within 24h.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
        {PRIORITIES.map(p => (
          <div key={p.rank} style={{
            background: '#1a1a24',
            border: '1px solid #2a2a38',
            borderRadius: 12,
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}>
            <span style={{
              width: 30, height: 30, borderRadius: '50%',
              background: '#0f0f13',
              border: '2px solid #2a2a38',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#888', fontSize: 12, fontWeight: 700,
              flexShrink: 0,
            }}>
              {p.rank}
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                <span style={{ color: '#e8e6f0', fontWeight: 600, fontSize: 14 }}>{p.label}</span>
                <span style={{
                  background: p.badgeColor + '22',
                  color: p.badgeColor,
                  border: `1px solid ${p.badgeColor}55`,
                  borderRadius: 4,
                  padding: '1px 7px',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 0.5,
                }}>
                  {p.badge}
                </span>
              </div>
              <p style={{ color: '#888', fontSize: 12, margin: 0, lineHeight: 1.4 }}>{p.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{
        padding: '12px 16px',
        background: '#1a1a24',
        border: '1px solid #2a2a38',
        borderRadius: 12,
        color: '#888',
        fontSize: 12,
        lineHeight: 1.5,
      }}>
        <strong style={{ color: '#e8e6f0' }}>Decision rule:</strong>{' '}
        Pick the highest-ranked item with available time. Only override if the lower-ranked item has an immovable deadline within 24 hours.
      </div>
    </div>
  );
}
