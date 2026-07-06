import React, { useState, useEffect } from 'react';
import api from '../services/api';

const PatientList = ({ onEdit, onLoad, onCall }) => {
  const [patients, setPatients] = useState([]);

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640;

  const fetchPatients = async () => {
    try {
      const res = await api.get('/patients');
      setPatients(res.data);
      if (onLoad) onLoad(res.data.length);
    } catch (err) {
      alert('Error al cargar pacientes');
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('¿Eliminar este paciente?')) {
      try {
        await api.delete(`/patients/${id}`);
        fetchPatients();
      } catch (err) {
        alert('Error al eliminar');
      }
    }
  };

  return (
    <div>
      {patients.length === 0 ? (
        <p style={{ color: '#64748b' }}>No hay pacientes registrados.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {patients.map(p => (
            <li key={p.id} style={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              justifyContent: 'space-between',
              alignItems: isMobile ? 'flex-start' : 'center',
              gap: isMobile ? '10px' : '0',
              padding: '12px 0',
              borderBottom: '1px solid #e2e8f0'
            }}>
              <div style={{ wordBreak: 'break-word' }}>
                <strong>{p.username}</strong>
                <span style={{
                  color: '#64748b',
                  marginLeft: isMobile ? '0' : '8px',
                  display: isMobile ? 'block' : 'inline'
                }}>
                  {p.telefono}
                </span>
              </div>

              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: isMobile ? '8px' : '0',
                width: isMobile ? '100%' : 'auto'
              }}>
                {onCall && (
                  <button
                    className="btn-primary"
                    style={{
                      marginRight: isMobile ? '0' : '8px',
                      flex: isMobile ? '1' : 'none'
                    }}
                    onClick={() => onCall(p)}
                  >
                    📞 Llamar
                  </button>
                )}

                <button
                  className="btn-secondary"
                  style={{
                    marginRight: isMobile ? '0' : '8px',
                    flex: isMobile ? '1' : 'none'
                  }}
                  onClick={() => onEdit(p)}
                >
                  Editar
                </button>

                <button
                  className="btn-danger"
                  style={{
                    flex: isMobile ? '1' : 'none'
                  }}
                  onClick={() => handleDelete(p.id)}
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PatientList;