import React, { useState } from 'react';

const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640;

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: isMobile ? '16px' : 0,
    boxSizing: 'border-box',
  },
  panel: {
    background: '#fff',
    borderRadius: '16px',
    padding: isMobile ? '24px 18px' : '32px',
    textAlign: 'center',
    minWidth: isMobile ? '0' : '320px',
    width: isMobile ? '100%' : 'auto',
    maxWidth: isMobile ? '320px' : 'none',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    boxSizing: 'border-box',
  },
  avatar: {
    width: isMobile ? '70px' : '80px',
    height: isMobile ? '70px' : '80px',
    borderRadius: '50%',
    background: '#e0e7ff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: isMobile ? '1.8rem' : '2rem',
    margin: '0 auto 16px',
  },
  status: {
    color: '#22c55e',
    fontWeight: 600,
    marginBottom: '8px',
  },
  callerName: {
    fontSize: isMobile ? '1.1rem' : '1.2rem',
    fontWeight: 600,
    marginBottom: '4px',
    wordBreak: 'break-word',
  },
  duration: {
    color: '#64748b',
    fontSize: '0.9rem',
    marginBottom: '24px',
  },
  btnHangup: {
    background: '#ef4444',
    color: '#fff',
    border: 'none',
    borderRadius: '50%',
    width: isMobile ? '58px' : '64px',
    height: isMobile ? '58px' : '64px',
    fontSize: isMobile ? '1.35rem' : '1.5rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  btnAccept: {
    background: '#22c55e',
    color: '#fff',
    border: 'none',
    borderRadius: '50%',
    width: isMobile ? '58px' : '64px',
    height: isMobile ? '58px' : '64px',
    fontSize: isMobile ? '1.35rem' : '1.5rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '16px',
  },
  btnReject: {
    background: '#ef4444',
    color: '#fff',
    border: 'none',
    borderRadius: '50%',
    width: isMobile ? '58px' : '64px',
    height: isMobile ? '58px' : '64px',
    fontSize: isMobile ? '1.35rem' : '1.5rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  muted: {
    background: '#f59e0b',
  },
};

const CallPanel = ({ inCall, isCalling, callerName, onHangup }) => {
  const [muted, setMuted] = useState(false);

  return (
    <div style={styles.overlay}>
      <div style={styles.panel}>
        <div style={styles.avatar}>👤</div>
        {isCalling ? (
          <>
            <div style={{ color: '#f59e0b', fontWeight: 600, marginBottom: '8px' }}>📞 Llamando...</div>
            <div style={styles.callerName}>{callerName || 'Paciente'}</div>
            <div style={{ ...styles.duration, marginBottom: '24px' }}>Esperando respuesta...</div>
          </>
        ) : (
          <>
            <div style={styles.status}>🔵 En llamada</div>
            <div style={styles.callerName}>{callerName || 'Paciente'}</div>
            <div style={styles.duration}>En curso</div>
          </>
        )}
        <audio ref={el => { if (el) el.autoplay = true; }} hidden />
        <div>
          {!isCalling && (
            <button
              style={{ ...styles.btnHangup, ...(muted ? styles.muted : {}), marginRight: '16px' }}
              onClick={() => setMuted(!muted)}
              title={muted ? 'Activar micrófono' : 'Silenciar'}
            >
              {muted ? '🔇' : '🎤'}
            </button>
          )}
          <button style={styles.btnHangup} onClick={onHangup}>
            📞
          </button>
        </div>
      </div>
    </div>
  );
};

export const IncomingCallAlert = ({ callerName, onAccept, onReject }) => (
  <div style={styles.overlay}>
    <div style={styles.panel}>
      <div style={styles.avatar}>📞</div>
      <div style={{ fontWeight: 600, color: '#f59e0b', marginBottom: '8px' }}>Llamada entrante</div>
      <div style={styles.callerName}>{callerName || 'Doctor'}</div>
      <div style={{ ...styles.duration, marginBottom: '24px' }}>¿Responder?</div>
      <div>
        <button style={styles.btnAccept} onClick={onAccept}>📞</button>
        <button style={styles.btnReject} onClick={onReject}>✕</button>
      </div>
    </div>
  </div>
);

export default CallPanel;