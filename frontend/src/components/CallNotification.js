import React from 'react';

const CallNotification = ({ data, onClose }) => {
  const { numero, paciente } = data;
  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640;

  return (
    <div style={{
      position: 'fixed',
      top: isMobile ? '10px' : '20px',
      right: isMobile ? '10px' : '20px',
      left: isMobile ? '10px' : 'auto',
      background: '#fff',
      border: '2px solid #2563eb',
      padding: isMobile ? '14px' : '18px',
      borderRadius: '12px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
      zIndex: 1000,
      maxWidth: isMobile ? 'none' : '340px',
      wordBreak: 'break-word',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '50%',
          background: '#dbeafe', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '1.2rem'
        }}>📞</div>
        <div>
          <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>
            Llamada entrante
          </div>
          <div style={{ fontSize: '0.78rem', color: '#f59e0b', fontWeight: 600 }}>
            {paciente ? 'Paciente registrado' : 'Número no registrado'}
          </div>
        </div>
      </div>

      <div style={{
        background: '#f8fafc', borderRadius: '8px', padding: '12px',
        marginBottom: '12px'
      }}>
        <div style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '4px' }}>
          📱 <strong>Número:</strong> {numero}
        </div>
        {paciente && (
          <>
            <div style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '4px' }}>
              👤 <strong>Paciente:</strong> {paciente.username}
            </div>
            <div style={{ fontSize: '0.82rem', color: '#475569' }}>
              🏷️ <strong>ID:</strong> {paciente.id}
            </div>
          </>
        )}
      </div>

      <button onClick={onClose} style={{
        width: '100%', padding: '9px', borderRadius: '8px',
        border: '1px solid #e2e8f0', background: 'white',
        color: '#475569', fontWeight: 600, cursor: 'pointer',
        fontSize: '0.88rem'
      }}>
        Cerrar
      </button>
    </div>
  );
};

export default CallNotification;
