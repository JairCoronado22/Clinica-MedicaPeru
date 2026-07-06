import React, { useState, useEffect } from 'react';
import api from '../services/api';
import FaceCapture from './FaceCapture';

const PatientForm = ({ patient, onClose, onSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [telefono, setTelefono] = useState('');
  const [faceDescriptor, setFaceDescriptor] = useState(null);

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640;

  useEffect(() => {
    if (patient) {
      setUsername(patient.username);
      setTelefono(patient.telefono);
    }
  }, [patient]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (patient) {
        await api.put(`/patients/${patient.id}`, { username, telefono, faceDescriptor });
      } else {
        if (!password) {
          alert('Debes establecer una contraseña');
          return;
        }
        await api.post('/patients', { username, password, telefono, faceDescriptor });
      }
      onClose();
      if (onSuccess) onSuccess();
      window.location.reload(); // recargar lista
    } catch (err) {
      alert(err.response?.data?.error || 'Error al guardar');
    }
  };

  return (
    <div style={{
      background: '#f8fafc',
      padding: isMobile ? '14px' : '20px',
      borderRadius: '12px',
      marginBottom: '20px'
    }}>
      <h3>{patient ? 'Editar Paciente' : 'Nuevo Paciente'}</h3>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Usuario"
          className="input-field"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          style={{
            width: '100%',
            boxSizing: 'border-box'
          }}
        />

        {!patient && (
          <input
            type="password"
            placeholder="Contraseña"
            className="input-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: '100%',
              boxSizing: 'border-box'
            }}
          />
        )}

        <input
          type="text"
          placeholder="Teléfono"
          className="input-field"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          required
          style={{
            width: '100%',
            boxSizing: 'border-box'
          }}
        />

        <div style={{
          margin: '12px 0',
          overflowX: 'auto'
        }}>
          <FaceCapture onCapture={(desc) => setFaceDescriptor(desc)} buttonText="Capturar rostro" />
        </div>

        <div style={{
          display: 'flex',
          gap: '8px',
          flexDirection: isMobile ? 'column' : 'row'
        }}>
          <button
            type="submit"
            className="btn-primary"
            style={{ width: isMobile ? '100%' : 'auto' }}
          >
            Guardar
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            style={{ width: isMobile ? '100%' : 'auto' }}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientForm;