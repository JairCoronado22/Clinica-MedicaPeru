import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import CallNotification from './CallNotification';
import socket from '../services/socket';

const DashboardPatient = () => {
  const { user, logout } = useAuth();
  const [citas, setCitas] = useState([]);
  const [incomingCall, setIncomingCall] = useState(null);
  const [activeTab, setActiveTab] = useState('perfil');

  useEffect(() => {
    socket.on('llamada-entrante', (data) => setIncomingCall(data));
    return () => socket.off('llamada-entrante');
  }, []);

  useEffect(() => {
    api.get('/citas').then(r => setCitas(r.data)).catch(() => {});
  }, []);

  const citasPendientes = citas.filter(c => c.estado === 'pendiente').length;

  const tabs = [
    { id: 'perfil', label: '👤 Mi Perfil' },
    { id: 'citas', label: '📅 Mis Citas' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>

      {/* Header */}
      <header style={{
        background: 'white', borderBottom: '1px solid #e2e8f0',
        padding: '16px 32px', display: 'flex',
        justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 1px 8px rgba(0,0,0,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '1.6rem' }}>🏥</span>
          <div>
            <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '1rem' }}>MedicaPeru</div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Portal del Paciente</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' }}>🧑‍⚕️ {user?.username}</div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Paciente</div>
          </div>
          <button onClick={logout} style={{
            padding: '8px 18px', borderRadius: '8px',
            background: '#f1f5f9', border: '1px solid #e2e8f0',
            color: '#475569', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem'
          }}>Salir</button>
        </div>
      </header>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>

        {/* Métricas */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px', marginBottom: '28px'
        }}>
          {[
            { value: user?.username, label: 'Usuario', icon: '👤', color: '#dbeafe' },
            { value: user?.telefono || '—', label: 'Teléfono', icon: '📱', color: '#d1fae5' },
            { value: citas.length, label: 'Total citas', icon: '📅', color: '#fef3c7' },
          ].map((m, i) => (
            <div key={i} style={{
              background: 'white', borderRadius: '14px', padding: '18px',
              boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
              border: '1px solid #f1f5f9', textAlign: 'center'
            }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '10px',
                background: m.color, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '1.2rem', margin: '0 auto 10px'
              }}>{m.icon}</div>
              <div style={{
                fontSize: i === 0 ? '1rem' : '1.4rem',
                fontWeight: 700, color: '#1e293b', lineHeight: 1.2
              }}>{m.value}</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>{m.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: '4px', background: 'white',
          borderRadius: '12px', padding: '6px',
          boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
          marginBottom: '24px', border: '1px solid #f1f5f9'
        }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              flex: 1, padding: '10px', borderRadius: '8px', border: 'none',
              background: activeTab === t.id ? '#2563eb' : 'transparent',
              color: activeTab === t.id ? 'white' : '#64748b',
              fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem',
              transition: 'all 0.2s'
            }}>{t.label}</button>
          ))}
        </div>

        {/* Tab: Perfil */}
        {activeTab === 'perfil' && (
          <div style={{
            background: 'white', borderRadius: '14px', padding: '28px',
            boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px' }}>
              <div style={{
                width: '72px', height: '72px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #dbeafe, #ede9fe)',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '2rem', flexShrink: 0
              }}>👤</div>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
                  {user?.username}
                </h2>
                <span style={{
                  padding: '3px 12px', borderRadius: '20px',
                  background: '#dbeafe', color: '#2563eb',
                  fontSize: '0.8rem', fontWeight: 600
                }}>Paciente</span>
              </div>
            </div>

            <div style={{ display: 'grid', gap: '12px' }}>
              {[
                { label: 'Nombre de usuario', value: user?.username, icon: '👤' },
                { label: 'Teléfono', value: user?.telefono || 'No registrado', icon: '📱' },
                { label: 'Citas pendientes', value: citasPendientes, icon: '⏳' },
                { label: 'Total de citas', value: citas.length, icon: '📅' },
              ].map((item, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  padding: '14px 16px', background: '#f8fafc',
                  borderRadius: '10px', border: '1px solid #f1f5f9'
                }}>
                  <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '2px' }}>{item.label}</div>
                    <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Citas */}
        {activeTab === 'citas' && (
          <div style={{
            background: 'white', borderRadius: '14px', padding: '24px',
            boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ color: '#1e293b' }}>📅 Mis Citas</h3>
              {citasPendientes > 0 && (
                <span style={{
                  padding: '4px 12px', borderRadius: '20px',
                  background: '#fef3c7', color: '#d97706',
                  fontSize: '0.82rem', fontWeight: 600
                }}>{citasPendientes} pendiente{citasPendientes > 1 ? 's' : ''}</span>
              )}
            </div>

            {citas.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
                <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>No tienes citas programadas.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {citas.map(c => (
                  <div key={c.id} style={{
                    padding: '16px', borderRadius: '10px',
                    border: '1px solid #f1f5f9', background: '#fafafa',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>
                        {c.motivo || 'Sin motivo especificado'}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                        🕐 {new Date(c.fecha).toLocaleString()}
                      </div>
                      {c.doctor_nombre && (
                        <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                          👨‍⚕️ Dr. {c.doctor_nombre}
                        </div>
                      )}
                    </div>
                    <span style={{
                      padding: '4px 12px', borderRadius: '20px',
                      fontSize: '0.78rem', fontWeight: 600, flexShrink: 0,
                      background: c.estado === 'pendiente' ? '#fef3c7'
                        : c.estado === 'confirmada' ? '#d1fae5'
                        : c.estado === 'completada' ? '#dbeafe' : '#fee2e2',
                      color: c.estado === 'pendiente' ? '#d97706'
                        : c.estado === 'confirmada' ? '#059669'
                        : c.estado === 'completada' ? '#2563eb' : '#dc2626'
                    }}>{c.estado}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {incomingCall && (
        <CallNotification data={incomingCall} onClose={() => setIncomingCall(null)} />
      )}
    </div>
  );
};

export default DashboardPatient;