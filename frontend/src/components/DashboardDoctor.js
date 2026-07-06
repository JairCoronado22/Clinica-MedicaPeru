import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import logger from '../utils/logger';
import { formatCitaDate } from '../utils/formatDate';
import PatientList from './PatientList';
import PatientForm from './PatientForm';
import CallNotification from './CallNotification';
import ClickToCall from './ClickToCall';
import PatientInfoPanel from './PatientInfoPanel';
import socket, { joinRoom } from '../services/socket';
import RTC_CONFIG from '../services/webrtcConfig';
import CallPanel, { IncomingCallAlert } from './CallPanel';

const DashboardDoctor = () => {
  const { user, logout } = useAuth();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [incomingCall, setIncomingCall] = useState(null);
  const [patientsCount, setPatientsCount] = useState(0);
  const [selectedPatientInfo, setSelectedPatientInfo] = useState(null);
  const [citas, setCitas] = useState([]);
  const [showCitaForm, setShowCitaForm] = useState(false);
  const [newCita, setNewCita] = useState({ paciente_id: '', doctor_id: user?.id, fecha: '', motivo: '' });
  const [patients, setPatients] = useState([]);
  const [citasCount, setCitasCount] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');

  const [callState, setCallState] = useState('idle');
  const [localStream, setLocalStream] = useState(null);
  const [incomingOffer, setIncomingOffer] = useState(null);
  const [callerSocketId, setCallerSocketId] = useState(null);
  const [callerName, setCallerName] = useState('');
  const [targetPatient, setTargetPatient] = useState(null);
  const remoteAudioRef = useRef(null);
  const pcRef = useRef(null);
  const callerSocketIdRef = useRef(null);

  useEffect(() => {
    if (user?.id) {
      logger.info('Doctor joinRoom', user.id);
      joinRoom(user.id);
    }
  }, [user]);

  useEffect(() => {
    socket.on('llamada-entrante', (data) => {
      logger.info('llamada-entrante recibida', data);
      setIncomingCall(data);
    });
    socket.on('incoming-call', ({ from, offer, callerName: name }) => {
      logger.info('incoming-call recibida de', name || 'Paciente');
      setCallerSocketId(from);
      callerSocketIdRef.current = from;
      setIncomingOffer(offer);
      setCallerName(name || 'Paciente');
    });
    socket.on('call-accepted', async ({ answer }) => {
      logger.info('call-accepted recibida');
      const pc = pcRef.current;
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        setCallState('connected');
      }
    });
    socket.on('ice-candidate', async ({ candidate }) => {
      const pc = pcRef.current;
      if (pc) {
        try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); }
        catch (e) { logger.warn('Error addIceCandidate', e.message); }
      }
    });
    socket.on('call-ended', () => {
      logger.info('call-ended recibida');
      hangupCall();
    });
    return () => {
      socket.off('llamada-entrante');
      socket.off('incoming-call');
      socket.off('call-accepted');
      socket.off('ice-candidate');
      socket.off('call-ended');
    };
  }, []);

  const getLocalStream = async () => {
    if (localStream) return localStream;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setLocalStream(stream);
      return stream;
    } catch (err) {
      alert('Error al acceder al micrófono');
      return null;
    }
  };

  const startCall = async (patient) => {
    logger.info('Iniciando llamada a paciente', patient?.id);
    const stream = await getLocalStream();
    if (!stream) return;
    setTargetPatient(patient);
    setCallerName(patient.username);
    setCallState('calling');
    const pc = new RTCPeerConnection(RTC_CONFIG);
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    pc.onicecandidate = (e) => {
      if (e.candidate) socket.emit('ice-candidate', { targetUserId: patient.id, candidate: e.candidate });
    };
    pc.onicecandidateerror = (e) => {
      logger.error('ICE candidate error', { url: e.url, code: e.errorCode, text: e.errorText });
    };
    pc.oniceconnectionstatechange = () => {
      logger.info('ICE state:', pc.iceConnectionState);
      if (pc.iceConnectionState === 'failed') {
        pc.getStats(null).then(stats => {
          stats.forEach(r => { if (r.type === 'candidate-pair' && r.state === 'failed') logger.warn('Failed pair', r); });
        });
      }
    };
    pc.ontrack = (e) => {
      logger.info('Track recibido');
      if (remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = e.streams[0];
        remoteAudioRef.current.play().catch(() => {});
      }
    };
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit('call-user', { targetUserId: patient.id, offer, callerName: user?.username });
    pcRef.current = pc;
  };

  const answerIncomingCall = async () => {
    const stream = await getLocalStream();
    if (!stream) return;
    setIncomingOffer(null);
    setCallState('connected');
    const pc = new RTCPeerConnection(RTC_CONFIG);
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    pc.onicecandidate = (e) => {
      if (e.candidate) socket.emit('ice-candidate', { targetSocketId: callerSocketId, candidate: e.candidate });
    };
    pc.onicecandidateerror = (e) => {
      logger.error('ICE candidate error', { url: e.url, code: e.errorCode, text: e.errorText });
    };
    pc.oniceconnectionstatechange = () => {
      logger.info('ICE state:', pc.iceConnectionState);
    };
    pc.ontrack = (e) => {
      logger.info('Track recibido');
      if (remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = e.streams[0];
        remoteAudioRef.current.play().catch(() => {});
      }
    };
    await pc.setRemoteDescription(new RTCSessionDescription(incomingOffer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit('accept-call', { targetSocketId: callerSocketId, answer });
    pcRef.current = pc;
  };

  const hangupCall = () => {
    if (pcRef.current) pcRef.current.close();
    if (localStream) localStream.getTracks().forEach(t => t.stop());
    if (callerSocketIdRef.current) {
      socket.emit('end-call', { targetSocketId: callerSocketIdRef.current });
    } else if (targetPatient) {
      socket.emit('end-call', { targetUserId: targetPatient.id });
    }
    pcRef.current = null;
    callerSocketIdRef.current = null;
    setLocalStream(null);
    setCallState('idle');
    setIncomingOffer(null);
    setCallerSocketId(null);
    setTargetPatient(null);
  };

  const rejectCall = () => {
    setIncomingOffer(null);
    setCallerSocketId(null);
  };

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
    logger.info('Doctor creando cita', newCita);
    try {
      const res = await api.post('/citas', newCita);
      logger.info('Cita creada', res.data);
      setShowCitaForm(false);
      setNewCita({ paciente_id: '', doctor_id: user?.id, fecha: '', motivo: '' });
      loadCitas();
    } catch (err) {
      logger.error('Error al crear cita', err.response?.data || err.message);
      alert('Error al crear cita: ' + (err.response?.data?.error || err.message));
    }
  };

  const tabs = [
    { id: 'overview', label: '📊' },
    { id: 'citas', label: '📅' },
    { id: 'patients', label: '👥' },
    { id: 'calls', label: '📞' },
  ];

  const tabLabels = {
    overview: 'Resumen',
    citas: 'Citas',
    patients: 'Pacientes',
    calls: 'Llamadas',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <audio ref={remoteAudioRef} autoPlay />

      {incomingOffer && (
        <IncomingCallAlert
          callerName={callerName}
          onAccept={answerIncomingCall}
          onReject={rejectCall}
        />
      )}

      {(callState === 'calling' || callState === 'connected') && (
        <CallPanel
          inCall={callState === 'connected'}
          isCalling={callState === 'calling'}
          callerName={callerName}
          onHangup={hangupCall}
        />
      )}

      {/* Header */}
      <header style={{
        background: 'white', borderBottom: '1px solid #e2e8f0',
        padding: '12px 16px', display: 'flex',
        justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 1px 8px rgba(0,0,0,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.4rem' }}>🏥</span>
          <div>
            <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.9rem' }}>MedicaPeru</div>
            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Panel del Doctor</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ textAlign: 'right', display: 'none' }} className="hide-mobile">
            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>👨‍⚕️ Dr. {user?.username}</div>
            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Doctor</div>
          </div>
          <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500 }}>Dr. {user?.username}</span>
          <button onClick={logout} style={{
            padding: '7px 14px', borderRadius: '8px',
            background: '#f1f5f9', border: '1px solid #e2e8f0',
            color: '#475569', fontWeight: 600, cursor: 'pointer', fontSize: '0.82rem'
          }}>Salir</button>
        </div>
      </header>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '16px' }}>

        {/* Métricas */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '12px', marginBottom: '20px'
        }}>
          {[
            { num: patientsCount, label: 'Pacientes', icon: '👥', color: '#dbeafe' },
            { num: citasCount, label: 'Pendientes', icon: '⏳', color: '#fef3c7' },
            { num: citas.length, label: 'Total citas', icon: '📅', color: '#d1fae5' },
          ].map((m, i) => (
            <div key={i} style={{
              background: 'white', borderRadius: '12px', padding: '14px 12px',
              boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
              display: 'flex', alignItems: 'center', gap: '10px',
              border: '1px solid #f1f5f9'
            }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '8px',
                background: m.color, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0
              }}>{m.icon}</div>
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>{m.num}</div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>{m.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: '4px', background: 'white',
          borderRadius: '12px', padding: '5px',
          boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
          marginBottom: '20px', border: '1px solid #f1f5f9',
          overflowX: 'auto'
        }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              flex: 1, padding: '9px 6px', borderRadius: '8px', border: 'none',
              background: activeTab === t.id ? '#2563eb' : 'transparent',
              color: activeTab === t.id ? 'white' : '#64748b',
              fontWeight: 600, cursor: 'pointer',
              fontSize: 'clamp(0.7rem, 2.5vw, 0.88rem)',
              transition: 'all 0.2s', whiteSpace: 'nowrap',
              minWidth: '60px'
            }}>
              {t.label} <span style={{ display: 'inline' }}>{tabLabels[t.id]}</span>
            </button>
          ))}
        </div>

        {/* Tab: Resumen */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            <div style={{ background: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <h3 style={{ marginBottom: '14px', color: '#1e293b', fontSize: '0.95rem' }}>📅 Próximas citas</h3>
              {citas.slice(0, 4).length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>No hay citas registradas.</p>
              ) : (
                citas.slice(0, 4).map(c => {
                  const patientData = patients.find(p => p.id === c.paciente_id) || { id: c.paciente_id, username: c.paciente_nombre, telefono: c.paciente_telefono };
                  return (
                    <div key={c.id} onClick={() => patientData?.id && setSelectedPatientInfo(patientData)} style={{
                      padding: '10px 0', borderBottom: '1px solid #f1f5f9',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px',
                      cursor: patientData?.id ? 'pointer' : 'default'
                    }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.paciente_nombre || '—'}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{formatCitaDate(c)}</div>
                      </div>
                      <span style={{
                        padding: '2px 8px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 600, flexShrink: 0,
                        background: c.estado === 'pendiente' ? '#fef3c7' : '#d1fae5',
                        color: c.estado === 'pendiente' ? '#d97706' : '#059669'
                      }}>{c.estado}</span>
                    </div>
                  );
                }))}
              )}
            </div>
            <div style={{ background: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <h3 style={{ marginBottom: '14px', color: '#1e293b', fontSize: '0.95rem' }}>👥 Últimos pacientes</h3>
              {patients.slice(0, 5).length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>No hay pacientes registrados.</p>
              ) : (
                patients.slice(0, 5).map(p => (
                  <div key={p.id} onClick={() => setSelectedPatientInfo(p)} style={{
                    padding: '10px 0', borderBottom: '1px solid #f1f5f9',
                    display: 'flex', alignItems: 'center', gap: '10px',
                    cursor: 'pointer'
                  }}>
                    <div style={{
                      width: '32px', height: '32px', borderRadius: '50%',
                      background: '#dbeafe', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '0.95rem', flexShrink: 0
                    }}>👤</div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.username}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{p.telefono}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab: Citas */}
        {activeTab === 'citas' && (
          <div style={{ background: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ color: '#1e293b', fontSize: '0.95rem' }}>📅 Citas</h3>
              <button onClick={() => setShowCitaForm(!showCitaForm)} style={{
                padding: '8px 16px', background: '#2563eb', color: 'white',
                border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem'
              }}>+ Nueva</button>
            </div>
            {showCitaForm && (
              <form onSubmit={handleCreateCita} style={{
                marginBottom: '16px', padding: '14px',
                background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                  <select required value={newCita.paciente_id}
                    onChange={e => setNewCita({ ...newCita, paciente_id: e.target.value })}
                    style={{ padding: '9px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem' }}>
                    <option value="">Seleccionar paciente</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.username} ({p.telefono})</option>)}
                  </select>
                  <input type="datetime-local" required value={newCita.fecha}
                    onChange={e => setNewCita({ ...newCita, fecha: e.target.value })}
                    style={{ padding: '9px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem' }} />
                  <input type="text" placeholder="Motivo" value={newCita.motivo}
                    onChange={e => setNewCita({ ...newCita, motivo: e.target.value })}
                    style={{ padding: '9px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem', gridColumn: '1 / -1' }} />
                </div>
                <button type="submit" style={{
                  marginTop: '10px', padding: '9px 20px', background: '#2563eb',
                  color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem'
                }}>Guardar</button>
              </form>
            )}
            {citas.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>No hay citas registradas.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '550px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                      {['Paciente', 'Fecha', 'Motivo', 'Estado', 'Acciones'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '8px 6px', fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {citas.map(c => (
                      <tr key={c.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                        <td style={{ padding: '10px 6px', fontWeight: 600, fontSize: '0.85rem' }}>{c.paciente_nombre || '—'}</td>
                        <td style={{ padding: '10px 6px', fontSize: '0.82rem', color: '#475569' }}>{formatCitaDate(c)}</td>
                        <td style={{ padding: '10px 6px', fontSize: '0.82rem', color: '#475569' }}>{c.motivo || '—'}</td>
                        <td style={{ padding: '10px 6px' }}>
                          <span style={{
                            padding: '2px 8px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600,
                            background: c.estado === 'pendiente' ? '#fef3c7'
                              : c.estado === 'confirmada' ? '#d1fae5'
                              : c.estado === 'completada' ? '#dbeafe' : '#fee2e2',
                            color: c.estado === 'pendiente' ? '#d97706'
                              : c.estado === 'confirmada' ? '#059669'
                              : c.estado === 'completada' ? '#2563eb' : '#dc2626'
                          }}>{c.estado}</span>
                        </td>
                        <td style={{ padding: '10px 6px' }}>
                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            {c.estado === 'pendiente' && (
                              <button onClick={async () => {
                                try {
                                  logger.info(`Confirmando cita ${c.id}`);
                                  await api.put(`/citas/${c.id}`, { estado: 'confirmada' });
                                  loadCitas();
                                } catch (e) { logger.error(`Error confirmar cita ${c.id}`, e); }
                              }} style={{
                                padding: '3px 8px', borderRadius: '6px', border: 'none',
                                background: '#d1fae5', color: '#059669', fontWeight: 600, cursor: 'pointer', fontSize: '0.7rem'
                              }}>Confirmar</button>
                            )}
                            {c.estado !== 'cancelada' && (
                              <button onClick={async () => {
                                try {
                                  logger.info(`Cancelando cita ${c.id}`);
                                  await api.put(`/citas/${c.id}`, { estado: 'cancelada' });
                                  loadCitas();
                                } catch (e) { logger.error(`Error cancelar cita ${c.id}`, e); }
                              }} style={{
                                padding: '3px 8px', borderRadius: '6px', border: 'none',
                                background: '#fee2e2', color: '#dc2626', fontWeight: 600, cursor: 'pointer', fontSize: '0.7rem'
                              }}>Cancelar</button>
                            )}
                            {c.estado === 'confirmada' && (
                              <button onClick={async () => {
                                try {
                                  logger.info(`Completando cita ${c.id}`);
                                  await api.put(`/citas/${c.id}`, { estado: 'completada' });
                                  loadCitas();
                                } catch (e) { logger.error(`Error completar cita ${c.id}`, e); }
                              }} style={{
                                padding: '3px 8px', borderRadius: '6px', border: 'none',
                                background: '#dbeafe', color: '#2563eb', fontWeight: 600, cursor: 'pointer', fontSize: '0.7rem'
                              }}>Completar</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab: Pacientes */}
        {activeTab === 'patients' && (
          <div style={{ background: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ color: '#1e293b', fontSize: '0.95rem' }}>👥 Pacientes</h3>
              <button onClick={() => { setSelectedPatient(null); setShowForm(true); }} style={{
                padding: '8px 16px', background: '#2563eb', color: 'white',
                border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem'
              }}>+ Nuevo</button>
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
              onCall={(p) => setSelectedPatientInfo(p)}
            />
          </div>
        )}

        {/* Tab: Llamadas */}
        {activeTab === 'calls' && (
          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{ background: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <h3 style={{ marginBottom: '14px', color: '#1e293b', fontSize: '0.95rem' }}>📞 Click to Call</h3>
              <ClickToCall onShowPatient={(p) => setSelectedPatientInfo(p)} />
            </div>
            <div style={{ background: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <h3 style={{ marginBottom: '8px', color: '#1e293b', fontSize: '0.95rem' }}>🧪 Simular llamada</h3>
              <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '14px' }}>
                Prueba la notificación en tiempo real simulando una llamada entrante.
              </p>
              <button style={{
                padding: '9px 20px', background: '#7c3aed', color: 'white',
                border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem'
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

      {selectedPatientInfo && (
        <PatientInfoPanel
          patient={selectedPatientInfo}
          onClose={() => setSelectedPatientInfo(null)}
          onCall={startCall}
        />
      )}

      {incomingCall && (
        <CallNotification data={incomingCall} onClose={() => setIncomingCall(null)} />
      )}
    </div>
  );
};

export default DashboardDoctor;