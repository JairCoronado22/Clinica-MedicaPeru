import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import FaceCapture from './FaceCapture';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('password');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { username, password });
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.error || 'Error al iniciar sesión');
    }
  };

  const handleFaceLogin = async (descriptor) => {
    try {
      const res = await api.post('/auth/login-face', { faceDescriptor: descriptor });
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.error || 'Error en reconocimiento facial');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', flexDirection: 'column',
      background: 'linear-gradient(135deg, #e0e7ff 0%, #f0f4ff 100%)'
    }}>

      {/* Header */}
      <header style={{
        padding: '14px 20px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', background: 'white',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <span style={{ fontSize: '1.4rem' }}>🏥</span>
          <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '1rem' }}>MedicaPeru</span>
        </Link>
        <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
          ¿No tienes cuenta?{' '}
          <Link to="/register" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
            Regístrate
          </Link>
        </span>
      </header>

      <div style={{
        flex: 1, display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '24px 16px'
      }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>

          {/* Título */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '16px',
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.6rem', margin: '0 auto 14px'
            }}>🏥</div>
            <h1 style={{ fontSize: 'clamp(1.3rem, 5vw, 1.6rem)', fontWeight: 800, color: '#1e293b', marginBottom: '6px' }}>
              Bienvenido de nuevo
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.88rem' }}>
              Inicia sesión para acceder a tu cuenta
            </p>
          </div>

          {/* Card */}
          <div style={{
            background: 'white', borderRadius: '16px', padding: '24px 20px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9'
          }}>

            {/* Toggle modo */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', background: '#f8fafc', borderRadius: '10px', padding: '4px' }}>
              {[
                { key: 'password', label: '🔑 Contraseña' },
                { key: 'face', label: '😊 Facial' },
              ].map(m => (
                <button key={m.key} onClick={() => setMode(m.key)} style={{
                  flex: 1, padding: '9px', borderRadius: '8px', border: 'none',
                  background: mode === m.key ? '#2563eb' : 'transparent',
                  color: mode === m.key ? 'white' : '#64748b',
                  fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem',
                  transition: 'all 0.2s'
                }}>{m.label}</button>
              ))}
            </div>

            {/* Login con contraseña */}
            {mode === 'password' && (
              <form onSubmit={handlePasswordLogin}>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '5px' }}>
                    Usuario
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.95rem' }}>👤</span>
                    <input
                      type="text"
                      placeholder="Tu usuario"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      style={{
                        width: '100%', padding: '10px 10px 10px 32px',
                        borderRadius: '8px', border: '1px solid #e2e8f0',
                        fontSize: '0.9rem', boxSizing: 'border-box',
                        outline: 'none', background: '#fafafa'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '5px' }}>
                    Contraseña
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.95rem' }}>🔒</span>
                    <input
                      type="password"
                      placeholder="Tu contraseña"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      style={{
                        width: '100%', padding: '10px 10px 10px 32px',
                        borderRadius: '8px', border: '1px solid #e2e8f0',
                        fontSize: '0.9rem', boxSizing: 'border-box',
                        outline: 'none', background: '#fafafa'
                      }}
                    />
                  </div>
                </div>

                <button type="submit" style={{
                  width: '100%', padding: '12px',
                  background: '#2563eb', color: 'white',
                  border: 'none', borderRadius: '8px',
                  fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer'
                }}>
                  Iniciar sesión
                </button>
              </form>
            )}

            {/* Login facial */}
            {mode === 'face' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  background: '#f8fafc', borderRadius: '8px', padding: '10px 12px',
                  marginBottom: '14px', border: '1px solid #e2e8f0'
                }}>
                  <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.5 }}>
                    📷 Mira a la cámara con buena iluminación y presiona <strong>Capturar</strong>.
                  </p>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <FaceCapture onCapture={handleFaceLogin} buttonText="Iniciar sesión con rostro" />
                </div>
              </div>
            )}

          </div>

          <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.8rem', color: '#94a3b8' }}>
            © 2026 MedicaPeru — Datos protegidos
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;