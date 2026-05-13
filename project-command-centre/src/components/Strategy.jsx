import React from 'react';
import { PRINCIPLES } from '../data/constants.js';

export default function Strategy() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: '#e8e6f0', fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Strategy Principles</h2>
        <p style={{ color: '#888', fontSize: 13 }}>Six rules for staying focused when the work gets hard.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {PRINCIPLES.map((p, i) => (
          <div key={i} style={{
            background: '#1a1a24',
            border: '1px solid #2a2a38',
            borderRadius: 12,
            padding: '14px 16px',
            display: 'flex',
            gap: 14,
            alignItems: 'flex-start',
          }}>
            <span style={{
              color: '#6c63ff',
              fontSize: 13,
              fontWeight: 700,
              minWidth: 18,
              marginTop: 2,
              flexShrink: 0,
            }}>
              {i + 1}.
            </span>
            <p style={{ margin: 0, color: '#e8e6f0', fontSize: 14, lineHeight: 1.6 }}>
              <strong style={{ color: '#e8e6f0' }}>{p.boldPhrase}</strong>
              <span style={{ color: '#b0aec8' }}>{p.rest}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
