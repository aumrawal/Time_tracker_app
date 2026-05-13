import React from 'react';
import { PROJECTS, DAYS, SLOTS, SCHEDULE } from '../data/constants.js';

const projectMap = Object.fromEntries(PROJECTS.map(p => [p.id, p]));

const SHORT_LABELS = {
  ml:    'ML',
  net:   'Net',
  learn: 'Legal AI',
  job:   'Job',
  rest:  '—',
};

export default function Schedule() {
  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ color: '#e8e6f0', fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Weekly Schedule</h2>
        <p style={{ color: '#888', fontSize: 13 }}>10am–1am daily · night-owl optimised</p>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'separate', borderSpacing: 4, width: '100%', minWidth: 580 }}>
          <thead>
            <tr>
              <th style={{
                width: 90, padding: '4px 8px',
                color: '#555', fontSize: 10,
                textAlign: 'left', fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: 1,
              }}>
                Slot
              </th>
              {DAYS.map(d => (
                <th key={d} style={{
                  padding: '4px 6px',
                  color: '#888', fontSize: 11,
                  textAlign: 'center', fontWeight: 600,
                }}>
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SLOTS.map(slot => (
              <tr key={slot.id}>
                <td style={{ padding: '4px 8px', verticalAlign: 'middle' }}>
                  <div style={{ color: '#e8e6f0', fontSize: 12, fontWeight: 600 }}>{slot.label}</div>
                  <div style={{ color: '#555', fontSize: 10, marginTop: 1 }}>{slot.time}</div>
                </td>
                {DAYS.map(day => {
                  const projId = SCHEDULE[slot.id]?.[day] || 'rest';
                  const proj = projectMap[projId];
                  const isRest = projId === 'rest';
                  return (
                    <td key={day} style={{ padding: 0 }}>
                      <div style={{
                        background: isRest ? '#1a1a24' : proj.light,
                        border: `1px solid ${isRest ? '#2a2a38' : proj.border}`,
                        borderRadius: 6,
                        padding: '8px 4px',
                        textAlign: 'center',
                        fontSize: 10,
                        fontWeight: isRest ? 400 : 700,
                        color: isRest ? '#333' : proj.textColor,
                        letterSpacing: 0.3,
                      }}>
                        {SHORT_LABELS[projId]}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 18 }}>
        {PROJECTS.map(proj => (
          <div key={proj.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              width: 10, height: 10, borderRadius: 3,
              background: proj.id === 'rest' ? '#2a2a38' : proj.color,
            }} />
            <span style={{ color: '#888', fontSize: 11 }}>{proj.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
