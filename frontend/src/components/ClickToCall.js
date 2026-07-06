import React, { useState } from 'react';
import api from '../services/api';

const ClickToCall = ({ onShowPatient }) => {
  const [numero, setNumero] = useState('');
  const [patientInfo, setPatientInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLookup = async () => {
    if (!numero) return;
    setLoading(true);
    try {
      const res = await api.get(`/patients`);
      const found = res.data.find(p => p.telefono === numero);
      if (found) {
        setPatientInfo(found);
      } else {
        setPatientInfo({ username: 'No registrado', telefono: numero, role: '—' });
      }
    } catch (err) {
      setPatientInfo({ username: 'Error al buscar', telefono: numero, role: '—' });
    }
    setLoading(false);
  };

  const handleCall = () => {
    if (patientInfo?.username !== 'No registrado' && onShowPatient) {
      onShowPatient(patientInfo);
    }
  };

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640;

  return (
    <div>
      {/* Buscador por número */}
      <div style={{
        display: 'flex', gap: '8px', marginBottom: '16px',
        flexDirection: isMobile ? 'column' : 'row'
      }}>
        <input
          type="text"
          placeholder="Buscar por teléfono (ej. 1001)"
          value={numero}
          onChange={(e) => setNumero(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
          style={{
            flex: 1, padding: '10px 12px', borderRadius: '8px',
            border: '1px solid #e2e8f0', fontSize: '0.88rem',
            outline: 'none'
          }}
        />
        <button onClick={handleLookup} disabled={!numero || loading} style={{
          padding: '10px 20px', background: numero ? '#2563eb' : '#cbd5e1',
          color: 'white', border: 'none', borderRadius: '8px',
          fontWeight: 600, cursor: numero ? 'pointer' : 'not-allowed',
          fontSize: '0.88rem'
        }}>
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>

      {/* Resultado */}
      {patientInfo && (
        <div style={{
          background: '#f8fafc', borderRadius: '12px',
          padding: '16px', border: '1px solid #e2e8f0'
        }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '0.88rem', color: '#1e293b' }}>
            📋 Datos del paciente
          </h4>

          {[
            { label: 'Nombre', value: patientInfo.username, icon: '👤' },
            { label: 'Teléfono', value: patientInfo.telefono, icon: '📱' },
            { label: 'Rol', value: patientInfo.role || 'patient', icon: '🏷️' },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '8px 0', borderBottom: i < 2 ? '1px solid #f1f5f9' : 'none'
            }}>
              <span style={{ fontSize: '0.95rem' }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{item.label}</div>
                <div style={{
                  fontWeight: 600, color: '#1e293b', fontSize: '0.9rem'
                }}>{item.value}</div>
              </div>
            </div>
          ))}

          {patientInfo.username !== 'No registrado' && patientInfo.username !== 'Error al buscar' && (
            <button onClick={handleCall} style={{
              width: '100%', marginTop: '12px', padding: '10px',
              background: '#2563eb', color: 'white', border: 'none',
              borderRadius: '8px', fontWeight: 600, cursor: 'pointer',
              fontSize: '0.9rem'
            }}>
              📞 Llamar (WebRTC)
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ClickToCall;
