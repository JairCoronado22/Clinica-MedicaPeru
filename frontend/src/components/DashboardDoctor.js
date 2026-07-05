import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import PatientList from './PatientList';
import PatientForm from './PatientForm';
import CallNotification from './CallNotification';
import ClickToCall from './ClickToCall';
import socket from '../services/socket';

const DashboardDoctor = () => {
  const { user, logout } = useAuth();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [incomingCall, setIncomingCall] = useState(null);
  const [patientsCount, setPatientsCount] = useState(0);
  const [citas, setCitas] = useState([]);
  const [showCitaForm, setShowCitaForm] = useState(false);
  const [newCita, setNewCita] = useState({ paciente_id: '', doctor_id: user?.id, fecha: '', motivo: '' });
  const [patients, setPatients] = useState([]);
  const [citasCount, setCitasCount] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    socket.on('llamada-entrante', (data) => setIncomingCall(data));
    return () => socket.off('llamada-entrante');
  }, []);

  useEffect(() => {
    api.get('/patients').then(r => setPatients(r.data)).catch(() => {});
  }, []);

  const loadCitas = () => {
    api.get('/citas').then(r => {
      setCitas(r.data);
      setCitasCount(r.data.filter(c => c.estado === 'pendiente').length);
    }).catch(() => {});
  };

  useEffect(() => { loadCitas(); }, []);

  const handlePatientsLoaded = (count) => setPatientsCount(count);

  const handleCreateCita = async (e) => {
    e.preventDefault();
    try {
      await api.post('/citas', newCita);
      setShowCitaForm(false);
      setNewCita({ paciente_id: '', doctor_id: user?.id, fecha: '', motivo: '' });
      loadCitas();
    } catch (err) {
      alert('Error al crear cita: ' + (err.response?.data?.error || err.message));
    }
  };

  const tabs = [
    { id: 'overview', label: '📊 Resumen' },
    { id: 'citas', label: '📅 Citas' },
    { id: 'patients', label: '👥 Pacientes' },
    { id: 'calls', label: '📞 Llamadas' },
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
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Panel del Doctor</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' }}>👨‍⚕️ Dr. {user?.username}</div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Doctor</div>
          </div>
          <button onClick={logout} style={{
            padding: '8px 18px', borderRadius: '8px',
            background: '#f1f5f9', border: '1px solid #e2e8f0',
            color: '#475569', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem'
          }}>Salir</button>
        </div>
      </header>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 24px' }}>

        {/* Métricas */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '16px', marginBottom: '28px'
        }}>
          {[
            { num: patientsCount, label: 'Pacientes', icon: '👥', color: '#dbeafe', iconColor: '#2563eb' },
            { num: citasCount, label: 'Citas pendientes', icon: '⏳', color: '#fef3c7', iconColor: '#d97706' },
            { num: citas.length, label: 'Total citas', icon: '📅', color: '#d1fae5', iconColor: '#059669' },
          ].map((m, i) => (
            <div key={i} style={{
              background: 'white', borderRadius: '14px', padding: '20px',
              boxShadow: '0 1px 6px rgba(0,0,0,0.06)', display: 'flex',
              alignItems: 'center', gap: '14px', border: '1px solid #f1f5f9'
            }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '10px',
                background: m.color, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0
              }}>{m.icon}</div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>{m.num}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>{m.label}</div>
              </div>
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

        {/* Tab: Resumen */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <h3 style={{ marginBottom: '16px', color: '#1e293b', fontSize: '1rem' }}>📅 Próximas citas</h3>
              {citas.slice(0, 4).length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>No hay citas registradas.</p>
              ) : (
                citas.slice(0, 4).map(c => (
                  <div key={c.id} style={{
                    padding: '10px 0', borderBottom: '1px solid #f1f5f9',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>{c.paciente_nombre || '—'}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{new Date(c.fecha).toLocaleString()}</div>
                    </div>
                    <span style={{
                      padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600,
                      background: c.estado === 'pendiente' ? '#fef3c7' : c.estado === 'confirmada' ? '#d1fae5' : '#f1f5f9',
                      color: c.estado === 'pendiente' ? '#d97706' : c.estado === 'confirmada' ? '#059669' : '#64748b'
                    }}>{c.estado}</span>
                  </div>
                ))
              )}
            </div>
            <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <h3 style={{ marginBottom: '16px', color: '#1e293b', fontSize: '1rem' }}>👥 Últimos pacientes</h3>
              {patients.slice(0, 5).length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>No hay pacientes registrados.</p>
              ) : (
                patients.slice(0, 5).map(p => (
                  <div key={p.id} style={{
                    padding: '10px 0', borderBottom: '1px solid #f1f5f9',
                    display: 'flex', alignItems: 'center', gap: '10px'
                  }}>
                    <div style={{
                      width: '34px', height: '34px', borderRadius: '50%',
                      background: '#dbeafe', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '1rem', flexShrink: 0
                    }}>👤</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>{p.username}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{p.telefono}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab: Citas */}
        {activeTab === 'citas' && (
          <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ color: '#1e293b' }}>📅 Citas</h3>
              <button onClick={() => setShowCitaForm(!showCitaForm)} style={{
                padding: '9px 20px', background: '#2563eb', color: 'white',
                border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer'
              }}>+ Nueva cita</button>
            </div>
            {showCitaForm && (
              <form onSubmit={handleCreateCita} style={{
                marginBottom: '20px', padding: '16px',
                background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <select required value={newCita.paciente_id}
                    onChange={e => setNewCita({ ...newCita, paciente_id: e.target.value })}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <option value="">Seleccionar paciente</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.username} ({p.telefono})</option>)}
                  </select>
                  <input type="datetime-local" required value={newCita.fecha}
                    onChange={e => setNewCita({ ...newCita, fecha: e.target.value })}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                  <input type="text" placeholder="Motivo" value={newCita.motivo}
                    onChange={e => setNewCita({ ...newCita, motivo: e.target.value })}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', gridColumn: '1 / -1' }} />
                </div>
                <button type="submit" style={{
                  marginTop: '12px', padding: '10px 24px', background: '#2563eb',
                  color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer'
                }}>Guardar cita</button>
              </form>
            )}
            {citas.length === 0 ? (
              <p style={{ color: '#94a3b8' }}>No hay citas registradas.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                    {['Paciente', 'Fecha', 'Motivo', 'Estado'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 8px', fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {citas.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                      <td style={{ padding: '12px 8px', fontWeight: 600, fontSize: '0.9rem' }}>{c.paciente_nombre || '—'}</td>
                      <td style={{ padding: '12px 8px', fontSize: '0.88rem', color: '#475569' }}>{new Date(c.fecha).toLocaleString()}</td>
                      <td style={{ padding: '12px 8px', fontSize: '0.88rem', color: '#475569' }}>{c.motivo || '—'}</td>
                      <td style={{ padding: '12px 8px' }}>
                        <span style={{
                          padding: '3px 10px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600,
                          background: c.estado === 'pendiente' ? '#fef3c7' : c.estado === 'confirmada' ? '#d1fae5' : '#f1f5f9',
                          color: c.estado === 'pendiente' ? '#d97706' : c.estado === 'confirmada' ? '#059669' : '#64748b'
                        }}>{c.estado}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab: Pacientes */}
        {activeTab === 'patients' && (
          <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ color: '#1e293b' }}>👥 Pacientes</h3>
              <button onClick={() => { setSelectedPatient(null); setShowForm(true); }} style={{
                padding: '9px 20px', background: '#2563eb', color: 'white',
                border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer'
              }}>+ Nuevo paciente</button>
            </div>
            {showForm && (
              <PatientForm
                patient={selectedPatient}
                onClose={() => { setShowForm(false); setSelectedPatient(null); }}
                onSuccess={() => window.location.reload()}
              />
            )}
            <PatientList
              onEdit={(p) => { setSelectedPatient(p); setShowForm(true); }}
              onLoad={handlePatientsLoaded}
            />
          </div>
        )}

        {/* Tab: Llamadas */}
        {activeTab === 'calls' && (
          <div style={{ display: 'grid', gap: '20px' }}>
            <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <h3 style={{ marginBottom: '16px', color: '#1e293b' }}>📞 Click to Call</h3>
              <ClickToCall />
            </div>
            <div style={{ background: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <h3 style={{ marginBottom: '8px', color: '#1e293b' }}>🧪 Simular llamada</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '16px' }}>
                Prueba la notificación en tiempo real simulando una llamada entrante.
              </p>
              <button style={{
                padding: '10px 24px', background: '#7c3aed', color: 'white',
                border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer'
              }} onClick={async () => {
                try {
                  await api.post('/calls/simular-llamada', { paciente_id: 2 });
                  alert('Llamada simulada enviada');
                } catch (err) {
                  alert('Error: ' + (err.response?.data?.error || err.message));
                }
              }}>📞 Simular llamada entrante</button>
            </div>
          </div>
        )}

      </div>

      {incomingCall && (
        <CallNotification data={incomingCall} onClose={() => setIncomingCall(null)} />
      )}
    </div>
  );
};

export default DashboardDoctor;