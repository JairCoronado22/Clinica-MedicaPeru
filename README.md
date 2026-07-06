# Clínica Médica Perú

[![Status](https://img.shields.io/badge/status-active-brightgreen)]()
[![React](https://img.shields.io/badge/React-18-blue)]()
[![Node](https://img.shields.io/badge/Node-18+-green)]()
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)]()

Sistema web de gestión clínica con videollamadas **WebRTC** (browser-to-browser), **reconocimiento facial** (face-api.js), notificaciones en tiempo real (Socket.IO) y autenticación JWT.

---

## Tabla de Contenidos

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Arquitectura](#arquitectura)
- [Inicio Rápido](#inicio-rápido)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API](#api)
- [Despliegue](#despliegue)
- [Solución de Problemas](#solución-de-problemas)
- [Licencia](#licencia)

---

## Features

- **Videollamadas WebRTC** — llamadas de audio browser-to-browser sin costo por minuto
- **Reconocimiento facial** — registro e inicio de sesión mediante rostro (face-api.js)
- **Gestión de citas** — solicitud, confirmación, cancelación y completado
- **Panel de pacientes** — historial de citas, perfil, llamadas a doctores
- **Panel de doctores** — lista de pacientes, CRUD, Click-to-Call
- **Notificaciones en tiempo real** — llamadas entrantes y eventos vía Socket.IO
- **Autenticación JWT** — login tradicional + facial

## Tech Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18, React Router, Socket.IO Client, Axios |
| Backend | Node.js, Express, Socket.IO, JWT, bcrypt |
| Base de datos | PostgreSQL 16 |
| Llamadas WebRTC | RTCPeerConnection + Socket.IO signaling |
| Reconocimiento facial | face-api.js (SSD Mobilenet v1) |
| Proxy | Nginx |
| Túnel HTTPS | Cloudflare Tunnel (trycloudflare.com) |
| Infraestructura | Azure VM (Ubuntu 24.04 LTS) |

## Arquitectura

```
                    Cloudflare Tunnel
                    (trycloudflare.com)
                          |
                   :443 (HTTPS)
                          |
                   Nginx :80
                  /        \
         /api/*, /socket.io/*   /*
         proxy_pass :3000       static files
              |                /var/www/html/
         Express :3000
         (backend)
              |
         PostgreSQL :5432
```

### Llamadas WebRTC

```
Navegador Doctor  ─────Socket.IO──────  Navegador Paciente
      |            signaling (ICE/offer)         |
      └─────────── PeerConnection ──────────────┘
                 (audio, browser-to-browser)
```

**Socket.IO events:**

| Evento | Dirección | Descripción |
|---|---|---|
| `join` | → backend | Registrar socket del usuario |
| `call-user` | caller → backend | Oferta SDP hacia el callee |
| `incoming-call` | backend → callee | Alerta de llamada entrante |
| `accept-call` | callee → backend | Respuesta SDP + aceptación |
| `ice-candidate` | bidireccional | ICE candidates para NAT traversal |
| `end-call` | cualquiera → backend | Colgar llamada |

## Inicio Rápido

```bash
git clone https://github.com/JairCoronado22/clinica-medicaperu.git
cd clinica-medicaperu

# Backend
cd backend && npm install && cp .env.example .env  # editar .env
node server.js

# Frontend (otra terminal)
cd frontend && npm install
echo "GENERATE_SOURCEMAP=false" > .env
npm start
```

> Para setup detallado (base de datos, modelos faciales, producción) ver [`docs/SETUP.md`](docs/SETUP.md).

## Estructura del Proyecto

```
clinica-medicaperu/
├── backend/
│   ├── server.js                    # Entry point
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                # Pool PostgreSQL
│   │   │   └── socket.js            # Socket.IO server + signaling
│   │   ├── middleware/
│   │   │   └── auth.js              # JWT middleware
│   │   ├── models/
│   │   │   └── User.js              # User model (CRUD + queries)
│   │   ├── routes/
│   │   │   ├── auth.js              # Login tradicional + facial
│   │   │   ├── citas.js             # CRUD citas
│   │   │   ├── doctores.js          # Listar doctores
│   │   │   ├── patients.js          # CRUD pacientes
│   │   │   └── calls.js             # Twilio fallback
│   │   ├── Services/
│   │   │   ├── facial.js            # Comparación facial
│   │   │   └── twilioService.js     # PSTN fallback
│   │   └── utils/
│   │       └── face.js              # Utilidades faciales
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── models/                  # face-api.js weights
│   ├── src/
│   │   ├── components/
│   │   │   ├── DashboardDoctor.js   # Panel doctor con WebRTC
│   │   │   ├── DashboardPatient.js  # Panel paciente con WebRTC
│   │   │   ├── CallPanel.js         # UI de llamada
│   │   │   ├── ClickToCall.js       # Búsqueda + llamada por teléfono
│   │   │   ├── PatientInfoPanel.js  # Info del paciente + citas recientes
│   │   │   ├── PatientList.js       # Lista pacientes
│   │   │   ├── PatientForm.js       # CRUD paciente
│   │   │   ├── FaceCapture.js       # Captura facial
│   │   │   ├── Login.js             # Login tradicional + facial
│   │   │   ├── Register.js          # Registro con foto
│   │   │   └── Home.js              # Landing page
│   │   ├── context/
│   │   │   └── AuthContext.js       # Contexto de autenticación
│   │   ├── services/
│   │   │   ├── api.js               # Axios instance
│   │   │   ├── socket.js            # Socket.IO client
│   │   │   └── webrtcConfig.js      # ICE/TURN servers
│   │   └── App.js                   # Router principal
│   └── package.json
├── docs/
│   └── SETUP.md                     # Setup detallado
├── README.md
└── .gitignore
```

## API

### Autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Registro (username, password, role, telefono, faceDescriptor?) |
| POST | `/api/auth/login` | Login tradicional |
| POST | `/api/auth/login-face` | Login facial |

### Citas

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/citas` | Listar citas (filtradas por rol) |
| POST | `/api/citas` | Crear cita |
| PUT | `/api/citas/:id` | Actualizar estado/fecha/motivo |
| DELETE | `/api/citas/:id` | Eliminar cita |

### Pacientes / Doctores

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/patients` | Listar pacientes |
| GET | `/api/doctores` | Listar doctores |
| POST | `/api/patients` | Crear paciente |
| PUT | `/api/patients/:id` | Actualizar paciente |
| DELETE | `/api/patients/:id` | Eliminar paciente |

## Despliegue

### Infraestructura

- **VM**: Azure Standard B2ats_v2 (2 vCPU, 1 GiB RAM)
- **OS**: Ubuntu 24.04 LTS
- **Región**: Chile Central
- **IP Pública**: `57.156.67.91`

### Actualizar frontend (build + rsync)

```bash
cd frontend && npm run build
rsync -avh build/ ubuntu@57.156.67.91:/var/www/html/
```

### Actualizar backend (pull + restart)

```bash
ssh ubuntu@57.156.67.91
cd ~/clinica-medicaperu && git pull origin main
sudo systemctl restart clinica-backend
```

### Comandos útiles

```bash
ssh ubuntu@57.156.67.91
url                              # URL actual del túnel
sudo systemctl status clinica-backend cloudflared-tunnel nginx
sudo journalctl -u clinica-backend.service -f
```

## Solución de Problemas

| Problema | Causa común | Solución |
|---|---|---|
| `ICE failed` en consola | Sin TURN server, NAT restrictivo | Configurar `REACT_APP_TURN_*` en build, o instalar Coturn en VM |
| POST `/api/citas` devuelve 500 | `estado` no incluido en INSERT | Ya corregido (setea `'pendiente'` por defecto) |
| Llamada no llega al destino | Usuario destino no logueado | Ambos deben estar en `joinRoom()` simultáneamente |
| `useAuth()` retorna null | Token expirado | Re-login |
| WebSocket desconectado | Nginx sin `Upgrade` headers | Verificar `proxy_set_header Upgrade $http_upgrade` |
| Modelos face-api no cargan | Permisos en `/models/` | `sudo chmod +x /var/www/html/` |

## Licencia

Proyecto académico — Universidad Tecnológica del Perú (UTP)
