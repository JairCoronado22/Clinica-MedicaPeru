import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>

      {/* Header */}
      <header style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '20px 40px', background: 'white',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 1px 8px rgba(0,0,0,0.06)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.8rem' }}>🏥</span>
          <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>MedicaPeru</span>
        </div>
        <nav style={{ display: 'flex', gap: '12px' }}>
          {!user ? (
            <>
              <Link to="/login" style={{
                padding: '10px 22px', borderRadius: '8px',
                background: '#2563eb', color: 'white',
                textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem'
              }}>Iniciar sesión</Link>
              <Link to="/register" style={{
                padding: '10px 22px', borderRadius: '8px',
                background: '#f1f5f9', color: '#1e293b',
                textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem',
                border: '1px solid #e2e8f0'
              }}>Registrarse</Link>
            </>
          ) : (
            <Link to="/dashboard" style={{
              padding: '10px 22px', borderRadius: '8px',
              background: '#2563eb', color: 'white',
              textDecoration: 'none', fontWeight: 600
            }}>Mi Dashboard</Link>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)',
        color: 'white', padding: '80px 40px', textAlign: 'center'
      }}>
        <h1 style={{ fontSize: '2.8rem', fontWeight: 800, marginBottom: '16px', lineHeight: 1.2 }}>
          Atención médica inteligente
        </h1>
        <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '560px', margin: '0 auto 32px', lineHeight: 1.6 }}>
          Gestión de pacientes, llamadas VoIP y reconocimiento facial en un solo lugar.
        </p>
        {!user && (
          <Link to="/register" style={{
            display: 'inline-block', padding: '14px 36px',
            background: 'white', color: '#2563eb',
            borderRadius: '10px', fontWeight: 700, fontSize: '1rem',
            textDecoration: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.15)'
          }}>
            Comenzar ahora →
          </Link>
        )}

        {/* Stats */}
        <div style={{
          display: 'flex', justifyContent: 'center', gap: '48px',
          marginTop: '48px', flexWrap: 'wrap'
        }}>
          {[
            { num: '+200', label: 'Pacientes atendidos' },
            { num: '+50', label: 'Doctores registrados' },
            { num: '24/7', label: 'Disponibilidad' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800 }}>{s.num}</div>
              <div style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '4px' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Características */}
      <section style={{ padding: '64px 40px', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '1.8rem', fontWeight: 700, marginBottom: '40px', color: '#1e293b' }}>
          ¿Qué ofrecemos?
        </h2>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px'
        }}>
          {[
            { icon: '🔐', title: 'Login seguro', desc: 'Reconocimiento facial y autenticación por contraseña.' },
            { icon: '📞', title: 'Llamadas VoIP', desc: 'Click to Call y detección automática con Asterisk.' },
            { icon: '📋', title: 'Gestión de pacientes', desc: 'CRUD completo: crear, editar, eliminar y listar.' },
            { icon: '📊', title: 'Métricas en tiempo real', desc: 'Dashboard con estadísticas y seguimiento.' },
          ].map((f, i) => (
            <div key={i} style={{
              background: 'white', borderRadius: '14px', padding: '28px 24px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.05)', textAlign: 'center',
              border: '1px solid #f1f5f9'
            }}>
              <div style={{ fontSize: '2.4rem', marginBottom: '12px' }}>{f.icon}</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '8px', color: '#1e293b' }}>{f.title}</div>
              <div style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section style={{ padding: '0 40px 64px', textAlign: 'center' }}>
          <div style={{
            background: 'white', borderRadius: '16px', padding: '40px',
            maxWidth: '600px', margin: '0 auto',
            boxShadow: '0 4px 20px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0'
          }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '12px', color: '#1e293b' }}>
              Únete a MedicaPeru
            </h3>
            <p style={{ color: '#64748b', marginBottom: '24px', lineHeight: 1.6 }}>
              Simplifica la gestión de tu clínica y mejora la atención a tus pacientes.
            </p>
            <Link to="/register" style={{
              display: 'inline-block', padding: '12px 32px',
              background: '#2563eb', color: 'white',
              borderRadius: '8px', fontWeight: 600, textDecoration: 'none'
            }}>Regístrate gratis</Link>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '24px 40px',
        borderTop: '1px solid #e2e8f0', color: '#94a3b8', fontSize: '0.85rem',
        background: 'white'
      }}>
        © 2026 MedicaPeru — Sistema de gestión clínica
      </footer>

    </div>
  );
};

export default Home;