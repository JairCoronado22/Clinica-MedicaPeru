import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import FaceCapture from './FaceCapture';

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [telefono, setTelefono] = useState('');
  const [faceDescriptor, setFaceDescriptor] = useState(null);
  const [step, setStep] = useState(1);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!faceDescriptor) {
      alert('Debes capturar tu rostro');
      return;
    }
    try {
      const res = await api.post('/auth/register', {
        username, password, role, telefono, faceDescriptor,
      });
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.error || 'Error en el registro');
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%)',
      display: 'flex', flexDirection: 'column'
    }}>

      {/* Header */}
      <header style={{
        padding: '16px 32px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', background: 'white',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <Link to="/" style={{
          display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none'
        }}>
          <span style={{ fontSize: '1.5rem' }}>🏥</span>
          <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '1.1rem' }}>MedicaPeru</span>
        </Link>
        <span style={{ fontSize: '0.9rem', color: '#64748b' }}>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
            Inicia sesión
          </Link>
        </span>
      </header>

      <div style={{
        flex: 1, display: 'flex', alignItems: 'flex-start',
        justifyContent: 'center', padding: '40px 20px'
      }}>
        <div style={{ width: '100%', maxWidth: '520px' }}>

          {/* Título */}
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '16px',
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.6rem', margin: '0 auto 16px'
            }}>🏥</div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1e293b', marginBottom: '6px' }}>
              Crear cuenta
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Completa el formulario y registra tu rostro para acceder
            </p>
          </div>

          {/* Pasos */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            marginBottom: '28px', justifyContent: 'center'
          }}>
            {[1, 2].map((s) => (
              <React.Fragment key={s}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%',
                  background: step >= s ? '#2563eb' : '#e2e8f0',
                  color: step >= s ? 'white' : '#94a3b8',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.3s'
                }}>{s}</div>
                {s < 2 && (
                  <div style={{
                    flex: 1, maxWidth: '80px', height: '2px',
                    background: step > s ? '#2563eb' : '#e2e8f0',
                    transition: 'all 0.3s'
                  }} />
                )}
              </React.Fragment>
            ))}
          </div>
          <div style={{
            display: 'flex', justifyContent: 'center', gap: '80px',
            marginBottom: '28px', marginTop: '-16px'
          }}>
            <span style={{ fontSize: '0.75rem', color: step >= 1 ? '#2563eb' : '#94a3b8', fontWeight: 600 }}>Datos</span>
            <span style={{ fontSize: '0.75rem', color: step >= 2 ? '#2563eb' : '#94a3b8', fontWeight: 600 }}>Rostro</span>
          </div>

          {/* Card */}
          <div style={{
            background: 'white', borderRadius: '20px', padding: '32px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9'
          }}>
            <form onSubmit={handleSubmit}>

              {/* Paso 1 */}
              {step === 1 && (
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', marginBottom: '20px' }}>
                    📋 Información personal
                  </h3>

                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                      Usuario
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>👤</span>
                      <input
                        type="text" placeholder="Ej: juan_perez"
                        value={username} onChange={(e) => setUsername(e.target.value)} required
                        style={{
                          width: '100%', padding: '11px 12px 11px 36px',
                          borderRadius: '8px', border: '1px solid #e2e8f0',
                          fontSize: '0.95rem', boxSizing: 'border-box',
                          outline: 'none', background: '#fafafa'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                      Contraseña
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>🔒</span>
                      <input
                        type="password" placeholder="Mínimo 6 caracteres"
                        value={password} onChange={(e) => setPassword(e.target.value)} required
                        style={{
                          width: '100%', padding: '11px 12px 11px 36px',
                          borderRadius: '8px', border: '1px solid #e2e8f0',
                          fontSize: '0.95rem', boxSizing: 'border-box',
                          outline: 'none', background: '#fafafa'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                      Teléfono / Extensión
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>📱</span>
                      <input
                        type="text" placeholder="Ej: 1001"
                        value={telefono} onChange={(e) => setTelefono(e.target.value)} required
                        style={{
                          width: '100%', padding: '11px 12px 11px 36px',
                          borderRadius: '8px', border: '1px solid #e2e8f0',
                          fontSize: '0.95rem', boxSizing: 'border-box',
                          outline: 'none', background: '#fafafa'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                      Rol
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      {[
                        { value: 'patient', label: 'Paciente', icon: '🧑‍⚕️' },
                        { value: 'doctor', label: 'Doctor', icon: '👨‍⚕️' },
                      ].map(r => (
                        <div key={r.value} onClick={() => setRole(r.value)} style={{
                          padding: '12px', borderRadius: '10px', cursor: 'pointer',
                          border: `2px solid ${role === r.value ? '#2563eb' : '#e2e8f0'}`,
                          background: role === r.value ? '#eff6ff' : 'white',
                          textAlign: 'center', transition: 'all 0.2s'
                        }}>
                          <div style={{ fontSize: '1.4rem', marginBottom: '4px' }}>{r.icon}</div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: role === r.value ? '#2563eb' : '#475569' }}>
                            {r.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button type="button" onClick={() => {
                    if (!username || !password || !telefono) {
                      alert('Completa todos los campos');
                      return;
                    }
                    setStep(2);
                  }} style={{
                    width: '100%', padding: '13px',
                    background: '#2563eb', color: 'white',
                    border: 'none', borderRadius: '10px',
                    fontWeight: 700, fontSize: '1rem', cursor: 'pointer'
                  }}>
                    Continuar →
                  </button>
                </div>
              )}

              {/* Paso 2 */}
              {step === 2 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <button type="button" onClick={() => setStep(1)} style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#64748b', fontSize: '1.2rem', padding: '4px'
                    }}>←</button>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
                      😊 Registro facial
                    </h3>
                  </div>

                  <div style={{
                    background: '#f8fafc', borderRadius: '10px', padding: '12px',
                    marginBottom: '16px', border: '1px solid #e2e8f0'
                  }}>
                    <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0, lineHeight: 1.5 }}>
                      📷 Mira a la cámara, asegúrate de tener buena iluminación y presiona <strong>Capturar rostro</strong>.
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                    <FaceCapture onCapture={(desc) => setFaceDescriptor(desc)} buttonText="Capturar rostro" />
                  </div>

                  <button type="submit" disabled={!faceDescriptor} style={{
                    width: '100%', padding: '13px',
                    background: faceDescriptor ? '#2563eb' : '#cbd5e1',
                    color: 'white', border: 'none', borderRadius: '10px',
                    fontWeight: 700, fontSize: '1rem',
                    cursor: faceDescriptor ? 'pointer' : 'not-allowed'
                  }}>
                    {faceDescriptor ? '✅ Completar registro' : 'Captura tu rostro primero'}
                  </button>
                </div>
              )}

            </form>
          </div>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: '#94a3b8' }}>
            © 2026 MedicaPeru — Datos protegidos
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;