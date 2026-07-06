import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCitaDate } from '../utils/formatDate';

const PatientInfoPanel = ({ patient, onClose, onCall }) => {
  const [citas, setCitas] = useState([]);
  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640;

  useEffect(() => {
    if (patient?.id) {
      api.get(`/citas`).then(r => {
        const filtered = r.data.filter(c => c.paciente_id === patient.id || c.paciente_nombre === patient.username);
        setCitas(filtered.slice(0, 5));
      }).catch(() => {});
    }
  }, [patient]);

  if (!patient) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0, right: 0, bottom: 0,
      width: isMobile ? '100%' : '380px',
      background: 'white',
      boxShadow: '-4px 0 24px rgba(0,0,0,0.15)',
      zIndex: 1500,
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: '#f8fafc'
      }}>
        <h3 style={{ margin: 0, fontSize: '1rem', color: '#1e293b' }}>
          👤 Ficha del paciente
        </h3>
        <button onClick={onClose} style={{
          background: 'none', border: 'none', fontSize: '1.2rem',
          cursor: 'pointer', color: '#64748b', padding: '4px'
        }}>✕</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        {/* Datos del paciente */}
        <div style={{
          background: '#f8fafc', borderRadius: '12px',
          padding: '16px', marginBottom: '16px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #dbeafe, #ede9fe)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.5rem', marginBottom: '12px'
          }}>👤</div>

          {[
            { label: 'Nombre', value: patient.username, icon: '👤' },
            { label: 'Teléfono', value: patient.telefono || '—', icon: '📱' },
            { label: 'Rol', value: patient.role || 'patient', icon: '🏷️' },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '8px 0', borderBottom: i < 2 ? '1px solid #f1f5f9' : 'none'
            }}>
              <span style={{ fontSize: '0.95rem' }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{item.label}</div>
                <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Acción llamar */}
        {onCall && (
          <button onClick={() => { onCall(patient); onClose(); }} style={{
            width: '100%', padding: '12px', marginBottom: '16px',
            background: '#2563eb', color: 'white', border: 'none',
            borderRadius: '10px', fontWeight: 700, fontSize: '0.95rem',
            cursor: 'pointer'
          }}>
            📞 Llamar ahora
          </button>
        )}

        {/* Citas recientes */}
        <div style={{
          background: '#f8fafc', borderRadius: '12px',
          padding: '16px', border: '1px solid #e2e8f0'
        }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '0.88rem', color: '#1e293b' }}>
            📅 Citas recientes
          </h4>
          {citas.length === 0 ? (
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>
              No tiene citas registradas.
            </p>
          ) : (
            citas.map(c => (
              <div key={c.id} style={{
                padding: '8px 0', borderBottom: '1px solid #f1f5f9',
                fontSize: '0.82rem'
              }}>
                <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: '2px' }}>
                  {c.motivo || 'Sin motivo'}
                </div>
                <div style={{ color: '#64748b', fontSize: '0.78rem' }}>
                  🕐 {formatCitaDate(c)}
                </div>
                <span style={{
                  display: 'inline-block', marginTop: '4px',
                  padding: '2px 8px', borderRadius: '20px',
                  fontSize: '0.7rem', fontWeight: 600,
                  background: c.estado === 'pendiente' ? '#fef3c7'
                    : c.estado === 'confirmada' ? '#d1fae5'
                    : c.estado === 'completada' ? '#dbeafe' : '#fee2e2',
                  color: c.estado === 'pendiente' ? '#d97706'
                    : c.estado === 'confirmada' ? '#059669'
                    : c.estado === 'completada' ? '#2563eb' : '#dc2626'
                }}>{c.estado}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientInfoPanel;
