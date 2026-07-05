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
        padding: '18px 40px', background: 'white',
        borderBottom: '1px solid #e2e8f0', position: 'sticky',
        top: 0, zIndex: 100, boxShadow: '0 1px 8px rgba(0,0,0,0.06)'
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
            }}>Ir a Dashboard</Link>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)',
        color: 'white', padding: '90px 40px', textAlign: 'center',
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span style={{
            display: 'inline-block', padding: '6px 16px', borderRadius: '20px',
            background: 'rgba(255,255,255,0.15)', fontSize: '0.85rem',
            fontWeight: 600, marginBottom: '20px', border: '1px solid rgba(255,255,255,0.2)'
          }}>🚀 Sistema de gestión clínica</span>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '16px', lineHeight: 1.15 }}>
            Atención médica<br />inteligente
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '520px', margin: '0 auto 36px', lineHeight: 1.6 }}>
            Conectamos doctores y pacientes con tecnología de vanguardia: gestión de pacientes, llamadas VoIP y reconocimiento facial.
          </p>
          {!user && (
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" style={{
                display: 'inline-block', padding: '14px 36px',
                background: 'white', color: '#2563eb',
                borderRadius: '10px', fontWeight: 700, fontSize: '1rem',
                textDecoration: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.15)'
              }}>Comenzar ahora →</Link>
              <Link to="/login" style={{
                display: 'inline-block', padding: '14px 36px',
                background: 'rgba(255,255,255,0.15)', color: 'white',
                borderRadius: '10px', fontWeight: 600, fontSize: '1rem',
                textDecoration: 'none', border: '1px solid rgba(255,255,255,0.3)'
              }}>Iniciar sesión</Link>
            </div>
          )}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: '48px',
            marginTop: '56px', flexWrap: 'wrap'
          }}>
            {[
              { num: '+200', label: 'Pacientes atendidos' },
              { num: '+50', label: 'Doctores registrados' },
              { num: '24/7', label: 'Disponibilidad' },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{s.num}</div>
                <div style={{ fontSize: '0.88rem', opacity: 0.75, marginTop: '4px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '320px', height: '320px', background: 'rgba(255,255,255,0.04)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-80px', left: '-40px', width: '260px', height: '260px', background: 'rgba(255,255,255,0.03)', borderRadius: '50%' }} />
      </section>

      {/* Características */}
      <section style={{ padding: '72px 40px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '1.9rem', fontWeight: 700, color: '#1e293b', marginBottom: '12px' }}>
            ¿Qué ofrecemos?
          </h2>
          <p style={{ color: '#64748b', fontSize: '1rem', maxWidth: '500px', margin: '0 auto' }}>
            Todo lo que necesitas para gestionar tu clínica de forma eficiente y moderna.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
          {[
            { icon: '🔐', title: 'Login seguro', desc: 'Reconocimiento facial y autenticación por usuario/contraseña para proteger tus datos.' },
            { icon: '📞', title: 'Llamadas VoIP', desc: 'Integración con Asterisk para Click to Call y detección automática de llamadas entrantes.' },
            { icon: '📋', title: 'Gestión de pacientes', desc: 'CRUD completo para doctores: crear, editar, eliminar y listar pacientes fácilmente.' },
            { icon: '📊', title: 'Métricas en tiempo real', desc: 'Dashboard con estadísticas de llamadas y pacientes para un mejor seguimiento.' },
          ].map((f, i) => (
            <div key={i} style={{
              background: 'white', borderRadius: '16px', padding: '28px 24px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.05)', textAlign: 'center',
              border: '1px solid #f1f5f9'
            }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '14px',
                background: ['#dbeafe', '#fce7f3', '#d1fae5', '#fef3c7'][i],
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.6rem', margin: '0 auto 16px'
              }}>{f.icon}</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '8px', color: '#1e293b' }}>{f.title}</div>
              <div style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Cómo funciona */}
      <section style={{ background: 'white', padding: '72px 40px', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '1.9rem', fontWeight: 700, color: '#1e293b', marginBottom: '12px' }}>
              ¿Cómo funciona?
            </h2>
            <p style={{ color: '#64748b', fontSize: '1rem' }}>
              En 3 simples pasos puedes empezar a usar MedicaPeru.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '32px' }}>
            {[
              { step: '1', icon: '📝', title: 'Regístrate', desc: 'Crea tu cuenta con tus datos y captura tu rostro para el reconocimiento facial.' },
              { step: '2', icon: '🔑', title: 'Inicia sesión', desc: 'Accede con tu usuario y contraseña, o simplemente con tu rostro.' },
              { step: '3', icon: '🏥', title: 'Gestiona', desc: 'Administra pacientes, citas y llamadas desde tu dashboard personalizado.' },
            ].map((item, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '50%',
                  background: '#2563eb', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '1.1rem', margin: '0 auto 16px'
                }}>{item.step}</div>
                <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{item.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b', marginBottom: '8px' }}>{item.title}</div>
                <div style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.6 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section style={{ padding: '72px 40px', textAlign: 'center' }}>
          <div style={{
            background: 'linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)',
            borderRadius: '20px', padding: '56px 40px',
            maxWidth: '700px', margin: '0 auto', color: 'white'
          }}>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px' }}>
              Únete a MedicaPeru
            </h3>
            <p style={{ opacity: 0.85, marginBottom: '28px', fontSize: '1rem', lineHeight: 1.6 }}>
              Simplifica la gestión de tu clínica y mejora la atención a tus pacientes.
            </p>
            <Link to="/register" style={{
              display: 'inline-block', padding: '14px 40px',
              background: 'white', color: '#2563eb',
              borderRadius: '10px', fontWeight: 700, textDecoration: 'none',
              fontSize: '1rem', boxShadow: '0 4px 14px rgba(0,0,0,0.2)'
            }}>Regístrate gratis →</Link>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '28px 40px',
        borderTop: '1px solid #e2e8f0', color: '#94a3b8',
        fontSize: '0.85rem', background: 'white'
      }}>
        <div style={{ marginBottom: '8px' }}>
          <span style={{ fontSize: '1.2rem' }}>🏥</span>
          <span style={{ fontWeight: 700, color: '#475569', marginLeft: '6px' }}>MedicaPeru</span>
        </div>
        © 2026 MedicaPeru. Todos los derechos reservados.
      </footer>

    </div>
  );
};

export default Home;