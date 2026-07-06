import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import logger from '../utils/logger';
import { formatCitaDate } from '../utils/formatDate';
import CallNotification from './CallNotification';
import socket, { joinRoom } from '../services/socket';
import RTC_CONFIG from '../services/webrtcConfig';
import CallPanel, { IncomingCallAlert } from './CallPanel';

const DashboardPatient = () => {
  const { user, logout } = useAuth();
  const [citas, setCitas] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [incomingCall, setIncomingCall] = useState(null);
  const [activeTab, setActiveTab] = useState('perfil');

  const [callState, setCallState] = useState('idle');
  const [localStream, setLocalStream] = useState(null);
  const [incomingOffer, setIncomingOffer] = useState(null);
  const [callerSocketId, setCallerSocketId] = useState(null);
  const [callerName, setCallerName] = useState('');
  const [targetDoctor, setTargetDoctor] = useState(null);
  const remoteAudioRef = useRef(null);
  const pcRef = useRef(null);
  const callerSocketIdRef = useRef(null);

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640;

  useEffect(() => {
    if (user?.id) {
      logger.info('Patient joinRoom', user.id);
      joinRoom(user.id);
    }
  }, [user]);

  useEffect(() => {
    socket.on('llamada-entrante', (data) => {
      logger.info('llamada-entrante recibida', data);
      setIncomingCall(data);
    });
    socket.on('incoming-call', ({ from, offer, callerName: name }) => {
      logger.info('incoming-call recibida de', name || 'Doctor');
      setCallerSocketId(from);
      callerSocketIdRef.current = from;
      setIncomingOffer(offer);
      setCallerName(name || 'Doctor');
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

  const startCall = async (doctor) => {
    logger.info('Iniciando llamada a doctor', doctor?.id);
    const stream = await getLocalStream();
    if (!stream) return;
    setTargetDoctor(doctor);
    setCallerName(doctor.username);
    setCallState('calling');
    const pc = new RTCPeerConnection(RTC_CONFIG);
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    pc.onicecandidate = (e) => {
      if (e.candidate) socket.emit('ice-candidate', { targetUserId: doctor.id, candidate: e.candidate });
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
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit('call-user', { targetUserId: doctor.id, offer, callerName: user?.username });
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
    pc.oniceconnectionstatechange = () => {
      console.log('ICE state:', pc.iceConnectionState);
    };
    pc.ontrack = (e) => {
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
    } else if (targetDoctor) {
      socket.emit('end-call', { targetUserId: targetDoctor.id });
    }
    pcRef.current = null;
    callerSocketIdRef.current = null;
    setLocalStream(null);
    setCallState('idle');
    setIncomingOffer(null);
    setCallerSocketId(null);
    setTargetDoctor(null);
  };

  const rejectCall = () => {
    setIncomingOffer(null);
    setCallerSocketId(null);
  };

  useEffect(() => {
    api.get('/citas').then(r => setCitas(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    api.get('/doctores').then(r => setDoctors(r.data)).catch(() => {});
  }, []);

  const citasPendientes = citas.filter(c => c.estado === 'pendiente').length;

  const tabs = [
    { id: 'perfil', label: '👤 Mi Perfil' },
    { id: 'citas', label: '📅 Mis Citas' },
    { id: 'llamar', label: '📞 Llamar' },
  ];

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
        padding: isMobile ? '12px 14px' : '16px 32px',
        display: 'flex',
        justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 1px 8px rgba(0,0,0,0.05)',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '12px' }}>
          <span style={{ fontSize: isMobile ? '1.35rem' : '1.6rem' }}>🏥</span>
          <div>
            <div style={{ fontWeight: 700, color: '#1e293b', fontSize: isMobile ? '0.9rem' : '1rem' }}>
              MedicaPeru
            </div>
            <div style={{ fontSize: isMobile ? '0.7rem' : '0.78rem', color: '#64748b' }}>
              Portal del Paciente
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '16px' }}>
          <div style={{ textAlign: 'right', display: isMobile ? 'none' : 'block' }}>
            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' }}>
              🧑‍⚕️ {user?.username}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Paciente</div>
          </div>

          <button onClick={logout} style={{
            padding: isMobile ? '7px 12px' : '8px 18px',
            borderRadius: '8px',
            background: '#f1f5f9', border: '1px solid #e2e8f0',
            color: '#475569', fontWeight: 600, cursor: 'pointer',
            fontSize: isMobile ? '0.8rem' : '0.9rem'
          }}>
            Salir
          </button>
        </div>
      </header>

      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        padding: isMobile ? '14px' : '24px'
      }}>

        {/* Métricas */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
          gap: isMobile ? '10px' : '16px',
          marginBottom: isMobile ? '18px' : '28px'
        }}>
          {[
            { value: user?.username, label: 'Usuario', icon: '👤', color: '#dbeafe' },
            { value: user?.telefono || '—', label: 'Teléfono', icon: '📱', color: '#d1fae5' },
            { value: citas.length, label: 'Total citas', icon: '📅', color: '#fef3c7' },
          ].map((m, i) => (
            <div key={i} style={{
              background: 'white', borderRadius: '14px',
              padding: isMobile ? '14px' : '18px',
              boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
              border: '1px solid #f1f5f9',
              textAlign: 'center',
              overflow: 'hidden'
            }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '10px',
                background: m.color, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '1.2rem', margin: '0 auto 10px'
              }}>
                {m.icon}
              </div>

              <div style={{
                fontSize: i === 0 ? '1rem' : '1.4rem',
                fontWeight: 700, color: '#1e293b', lineHeight: 1.2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {m.value}
              </div>

              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
                {m.label}
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: '4px', background: 'white',
          borderRadius: '12px', padding: '6px',
          boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
          marginBottom: isMobile ? '18px' : '24px',
          border: '1px solid #f1f5f9'
        }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              flex: 1, padding: isMobile ? '9px 6px' : '10px',
              borderRadius: '8px', border: 'none',
              background: activeTab === t.id ? '#2563eb' : 'transparent',
              color: activeTab === t.id ? 'white' : '#64748b',
              fontWeight: 600, cursor: 'pointer',
              fontSize: isMobile ? '0.8rem' : '0.88rem',
              transition: 'all 0.2s'
            }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Perfil */}
        {activeTab === 'perfil' && (
          <div style={{
            background: 'white', borderRadius: '14px',
            padding: isMobile ? '18px' : '28px',
            boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
            border: '1px solid #f1f5f9'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              alignItems: 'center',
              textAlign: isMobile ? 'center' : 'left',
              gap: isMobile ? '12px' : '20px',
              marginBottom: isMobile ? '22px' : '28px'
            }}>
              <div style={{
                width: isMobile ? '64px' : '72px',
                height: isMobile ? '64px' : '72px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #dbeafe, #ede9fe)',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center',
                fontSize: isMobile ? '1.8rem' : '2rem',
                flexShrink: 0
              }}>
                👤
              </div>

              <div>
                <h2 style={{
                  fontSize: isMobile ? '1.15rem' : '1.3rem',
                  fontWeight: 700,
                  color: '#1e293b',
                  marginBottom: '4px',
                  wordBreak: 'break-word'
                }}>
                  {user?.username}
                </h2>

                <span style={{
                  padding: '3px 12px', borderRadius: '20px',
                  background: '#dbeafe', color: '#2563eb',
                  fontSize: '0.8rem', fontWeight: 600
                }}>
                  Paciente
                </span>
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
                  display: 'flex', alignItems: 'center', gap: isMobile ? '10px' : '14px',
                  padding: isMobile ? '12px' : '14px 16px',
                  background: '#f8fafc',
                  borderRadius: '10px',
                  border: '1px solid #f1f5f9'
                }}>
                  <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '2px' }}>
                      {item.label}
                    </div>
                    <div style={{
                      fontWeight: 600,
                      color: '#1e293b',
                      fontSize: '0.95rem',
                      wordBreak: 'break-word'
                    }}>
                      {item.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Citas */}
        {activeTab === 'citas' && (
          <div>
            {/* Solicitar nueva cita */}
            <div style={{
              background: 'white', borderRadius: '14px',
              padding: isMobile ? '18px' : '24px',
              boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
              border: '1px solid #f1f5f9',
              marginBottom: '16px'
            }}>
              <h3 style={{ color: '#1e293b', marginBottom: '16px' }}>
                📅 Solicitar nueva cita
              </h3>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const citaData = {
                  paciente_id: user.id,
                  doctor_id: fd.get('doctor_id'),
                  fecha: fd.get('fecha'),
                  motivo: fd.get('motivo'),
                };
                logger.info('Paciente solicitando cita', citaData);
                try {
                  const res = await api.post('/citas', citaData);
                  logger.info('Cita creada', res.data);
                  api.get('/citas').then(r => setCitas(r.data)).catch(() => {});
                  e.target.reset();
                } catch (err) {
                  logger.error('Error al crear cita', err.response?.data || err.message);
                  alert('Error: ' + (err.response?.data?.error || err.message));
                }
              }}>
                <div style={{ display: 'grid', gap: '10px' }}>
                  <select name="doctor_id" required style={{
                    padding: '9px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem'
                  }}>
                    <option value="">Seleccionar doctor</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.username}</option>)}
                  </select>
                  <input type="datetime-local" name="fecha" required style={{
                    padding: '9px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem'
                  }} />
                  <input type="text" name="motivo" placeholder="Motivo de la consulta" style={{
                    padding: '9px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem'
                  }} />
                  <button type="submit" style={{
                    padding: '10px', background: '#2563eb', color: 'white',
                    border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem'
                  }}>Solicitar cita</button>
                </div>
              </form>
            </div>

            <div style={{
              background: 'white', borderRadius: '14px',
              padding: isMobile ? '18px' : '24px',
              boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
              border: '1px solid #f1f5f9'
            }}>
              <div style={{
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                justifyContent: 'space-between',
                alignItems: isMobile ? 'flex-start' : 'center',
                gap: isMobile ? '8px' : '0',
                marginBottom: '20px'
              }}>
                <h3 style={{ color: '#1e293b', margin: 0 }}>
                  📅 Mis Citas
                </h3>

                {citasPendientes > 0 && (
                  <span style={{
                    padding: '4px 12px', borderRadius: '20px',
                    background: '#fef3c7', color: '#d97706',
                    fontSize: '0.82rem', fontWeight: 600
                  }}>
                    {citasPendientes} pendiente{citasPendientes > 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {citas.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
                  <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
                    No tienes citas programadas.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {citas.map(c => (
                    <div key={c.id} style={{
                      padding: isMobile ? '14px' : '16px',
                      borderRadius: '10px',
                      border: '1px solid #f1f5f9',
                      background: '#fafafa',
                      display: 'flex',
                      flexDirection: isMobile ? 'column' : 'row',
                      justifyContent: 'space-between',
                      alignItems: isMobile ? 'flex-start' : 'center',
                      gap: isMobile ? '10px' : '14px'
                    }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{
                          fontWeight: 600,
                          color: '#1e293b',
                          marginBottom: '4px',
                          wordBreak: 'break-word'
                        }}>
                          {c.motivo || 'Sin motivo especificado'}
                        </div>

                        <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                          🕐 {formatCitaDate(c)}
                        </div>

                        {c.doctor_nombre && (
                          <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                            👨‍⚕️ Dr. {c.doctor_nombre}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                        <span style={{
                          padding: '4px 12px', borderRadius: '20px',
                          fontSize: '0.78rem', fontWeight: 600,
                          background: c.estado === 'pendiente' ? '#fef3c7'
                            : c.estado === 'confirmada' ? '#d1fae5'
                            : c.estado === 'completada' ? '#dbeafe' : '#fee2e2',
                          color: c.estado === 'pendiente' ? '#d97706'
                            : c.estado === 'confirmada' ? '#059669'
                            : c.estado === 'completada' ? '#2563eb' : '#dc2626'
                        }}>
                          {c.estado}
                        </span>

                        {c.estado === 'pendiente' && (
                          <button onClick={async () => {
                            try {
                              logger.info(`Paciente cancelando cita ${c.id}`);
                              await api.put(`/citas/${c.id}`, { estado: 'cancelada' });
                              api.get('/citas').then(r => setCitas(r.data)).catch(() => {});
                            } catch (e) { logger.error(`Error cancelar cita ${c.id}`, e); }
                          }} style={{
                            padding: '4px 10px', borderRadius: '6px', border: 'none',
                            background: '#fee2e2', color: '#dc2626', fontWeight: 600, cursor: 'pointer', fontSize: '0.75rem'
                          }}>Cancelar</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Llamar */}
        {activeTab === 'llamar' && (
          <div style={{
            background: 'white', borderRadius: '14px',
            padding: isMobile ? '18px' : '24px',
            boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
            border: '1px solid #f1f5f9'
          }}>
            <h3 style={{ color: '#1e293b', marginBottom: '16px' }}>
              📞 Llamar a un doctor
            </h3>

            {doctors.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>👨‍⚕️</div>
                <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
                  No hay doctores disponibles.
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {doctors.map(d => (
                  <div key={d.id} style={{
                    padding: '14px 16px',
                    borderRadius: '10px',
                    border: '1px solid #f1f5f9',
                    background: '#fafafa',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{
                        fontWeight: 600, color: '#1e293b',
                        fontSize: '0.95rem', marginBottom: '2px',
                        wordBreak: 'break-word'
                      }}>
                        👨‍⚕️ Dr. {d.username}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                        📱 {d.telefono || '—'}
                      </div>
                    </div>
                    <button
                      onClick={() => startCall(d)}
                      disabled={callState !== 'idle'}
                      style={{
                        padding: '9px 18px',
                        background: callState === 'idle' ? '#2563eb' : '#cbd5e1',
                        color: 'white', border: 'none', borderRadius: '8px',
                        fontWeight: 600, cursor: callState === 'idle' ? 'pointer' : 'not-allowed',
                        fontSize: '0.88rem', flexShrink: 0
                      }}
                    >
                      📞 Llamar
                    </button>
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
