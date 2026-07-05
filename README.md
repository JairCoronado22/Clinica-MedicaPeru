# Clínica Médica Perú

Sistema web de gestión clínica con **videollamadas WebRTC**, **reconocimiento facial (face-api.js)**, **notificaciones en tiempo real (Socket.IO)** y autenticación JWT.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + React Router + Socket.IO Client |
| Backend | Node.js + Express + Socket.IO |
| Base de datos | PostgreSQL 16 |
| Llamadas WebRTC | PeerConnection + Socket.IO signaling |
| Llamadas PSTN (fallback) | Twilio |
| Reconocimiento facial | face-api.js (SSD Mobilenet v1) |
| Autenticación | JWT + bcrypt |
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
              |               /var/www/html/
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

- Sin costo por minuto
- Sin restricciones geográficas
- Sin necesidad de números telefónicos
- El doctor ve el botón Llamar en la lista de pacientes
- El paciente recibe una alerta con opciones Aceptar/Rechazar

### Flujo de autenticación

```
Login tradicional:
  POST /api/auth/login → { username, password } → JWT

Login facial:
  POST /api/auth/login-face → { faceDescriptor } → matching → JWT

Registro:
  POST /api/auth/register → { username, password, role, telefono, faceDescriptor? }
```

## Requisitos

- Node.js 18+
- PostgreSQL 14+
- Navegador con cámara (Chrome/Edge/Firefox)
- npm

## Instalación (desarrollo local)

### 1. Clonar

```bash
git clone https://github.com/JairCoronado22/clinica-medicaperu.git
cd clinica-medicaperu
```

### 2. Base de datos

```bash
sudo -u postgres psql <<EOF
CREATE DATABASE clinica_db;
CREATE USER clinica_user WITH PASSWORD 'Clinica2024X';
GRANT ALL PRIVILEGES ON DATABASE clinica_db TO clinica_user;
\c clinica_db
GRANT ALL ON SCHEMA public TO clinica_user;

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('doctor', 'patient', 'admin')),
  telefono VARCHAR(20) UNIQUE,
  face_descriptor JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS citas (
  id SERIAL PRIMARY KEY,
  paciente_id INTEGER REFERENCES users(id),
  doctor_id INTEGER REFERENCES users(id),
  fecha TIMESTAMP NOT NULL,
  motivo TEXT,
  estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'completada')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_telefono ON users(telefono);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_citas_fecha ON citas(fecha);
EOF

sudo -u postgres psql -d clinica_db -c "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO clinica_user;"
sudo -u postgres psql -d clinica_db -c "GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO clinica_user;"
```

### 3. Backend

```bash
cd backend
npm install
```

Crear `backend/.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=clinica_db
DB_USER=clinica_user
DB_PASSWORD=Clinica2024X
JWT_SECRET=clinica_secret_change_this_in_production
FRONTEND_URL=http://localhost:3001
```

```bash
node server.js
# Backend corriendo en http://localhost:3000
```

### 4. Frontend

```bash
cd frontend
npm install

# .env
echo "GENERATE_SOURCEMAP=false" > .env

PORT=3001 npm start
# Abrir http://localhost:3001
```

### 5. Modelos face-api.js

Descargar modelos dentro de `frontend/public/models/` (necesario para login facial):

```bash
cd frontend/public
mkdir -p models && cd models
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-weights_manifest.json
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-shard1
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/ssd_mobilenetv1_model-shard2
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-weights_manifest.json
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-shard1
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-weights_manifest.json
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard1
curl -LO https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard2
```

## Despliegue en Azure VM

### Infraestructura

- **VM**: Standard B2ats_v2 (2 vCPU, 1 GiB RAM)
- **OS**: Ubuntu 24.04 LTS x64
- **Región**: Chile Central
- **IP Pública**: `57.156.67.91`

### Stack en producción

| Componente | Puerto | Detalle |
|---|---|---|
| Nginx | 80 | Sirve frontend estático + proxy reverso |
| Backend (Node.js) | 3000 | Express + Socket.IO (systemd) |
| PostgreSQL | 5432 | Base de datos |
| Cloudflare Tunnel | — | HTTPS público (trycloudflare.com) |

### Estructura Nginx

```
root /var/www/html/   → frontend build (React)
location /api/        → proxy_pass http://localhost:3000
location /socket.io/  → proxy_pass http://localhost:3000
location /            → archivos estáticos
```

### Comandos de administración

#### Actualizar frontend (build local + subir a VM)

Build en tu PC (más rápido) y luego subes solo la build a la VM:

```bash
# 1. En tu PC: build
cd frontend
npm run build

# 2. Subir build a la VM
rsync -avh build/ ubuntu@57.156.67.91:/var/www/html/

# 3. En la VM: ver resultado
curl http://localhost/ | head -5
```

#### Actualizar backend (pull + restart)

```bash
ssh ubuntu@57.156.67.91
cd ~/clinica-medicaperu
git fetch origin
git pull origin main
sudo systemctl restart clinica-backend
```

#### Comandos generales en la VM

```bash
# SSH
ssh ubuntu@57.156.67.91

# Ver URL actual del túnel
url

# Ver estado de servicios
sudo systemctl status clinica-backend
sudo systemctl status cloudflared-tunnel
sudo systemctl status nginx

# Ver logs
sudo journalctl -u clinica-backend.service -f
sudo journalctl -u cloudflared-tunnel.service -f
sudo tail -f /var/log/nginx/access.log

# Backend
curl http://localhost/api/health

# Frontend
curl http://localhost/ | head -5

# Base de datos
PGPASSWORD=Clinica2024X psql -h localhost -U clinica_user -d clinica_db
```

### Túnel Cloudflare

El túnel se reinicia automáticamente al bootear la VM via systemd (`cloudflared-tunnel.service`). La URL cambia en cada reinicio. Para obtener la URL actual:

```bash
url
# o
~/start-tunnel.sh
```

## Roles de usuario

| Rol | Acceso |
|---|---|
| admin | DashboardDoctor + CRUD pacientes |
| doctor | DashboardDoctor + lista pacientes + llamadas |
| patient | DashboardPatient + citas + llamadas entrantes |

## WebRTC Calls

### Cómo funciona

1. Doctor y paciente inician sesión → ambos conectados por Socket.IO
2. Doctor ve lista de pacientes con botón Llamar
3. Doctor hace clic → ofrece llamada → paciente ve alerta entrante
4. Paciente acepta → se establece PeerConnection (audio)
5. Cuelga cualquiera de los dos → se cierra la conexión

### Arquitectura WebRTC

```
Socket.IO events:
  join-room          → registrar socket del usuario
  offer              → oferta SDP (doctor → paciente)
  answer             → respuesta SDP (paciente → doctor)
  ice-candidate      → ICE candidates (bidireccional)
  incoming-call      → alerta al paciente
  call-accepted      → confirmación al doctor
  call-rejected      → aviso al doctor
  end-call           → colgar llamada
```

## Archivos importantes

| Ruta | Descripción |
|---|---|
| `backend/server.js` | Entry point Express + Socket.IO |
| `backend/src/config/socket.js` | Servidor Socket.IO + WebRTC signaling |
| `backend/src/config/db.js` | Conexión PostgreSQL |
| `backend/src/Services/facial.js` | Comparación de descriptores faciales |
| `backend/src/Services/twilioService.js` | Llamadas PSTN (fallback) |
| `backend/src/routes/auth.js` | Login tradicional y facial |
| `backend/src/routes/patients.js` | CRUD pacientes |
| `backend/src/routes/citas.js` | CRUD citas |
| `backend/src/middleware/auth.js` | Middleware JWT |
| `frontend/src/services/socket.js` | Cliente Socket.IO + joinRoom |
| `frontend/src/services/api.js` | Cliente Axios |
| `frontend/src/components/DashboardDoctor.js` | Panel médico con WebRTC |
| `frontend/src/components/DashboardPatient.js` | Panel paciente con WebRTC |
| `frontend/src/components/CallPanel.js` | UI de llamada + alerta entrante |
| `frontend/src/components/PatientList.js` | Lista pacientes + botón Llamar |
| `frontend/src/components/FaceCapture.js` | Captura facial para registro/login |
| `frontend/src/components/Home.js` | Landing page |
| `frontend/src/components/Login.js` | Login tradicional + facial |
| `frontend/src/components/Register.js` | Registro con foto facial |

## Solución de problemas

### WebRTC: no se escucha audio al contestar

El `pc.ontrack` debe estar asignado **antes** de crear la `answer`. Verificar que `remoteAudioRef.current.srcObject` se asigne en `ontrack` en ambos lados.

### WebRTC: llamada no llega al paciente

Ambos deben estar logueados simultáneamente. Revisar logs del backend con `journalctl -u clinica-backend.service -f`. El evento `join-room` debe mostrar ambos usuarios en `userSockets`.

### Face-api: modelos no cargan

Los modelos deben estar en `/models/` dentro del build. En la VM: `/var/www/html/models/`. Asegurar permisos de lectura con `sudo chmod +x /var/www/html/`.

### Face-api: no se detecta rostro

Buena iluminación frontal, rostro centrado, sin lentes que reflejen.

### Error de conexión WebSocket

Con Nginx, el frontend usa `io()` (URL relativa). Nginx debe tener `proxy_set_header Upgrade $http_upgrade` y `proxy_set_header Connection "upgrade"` en el location de Socket.IO.

### Túnel caído

```bash
sudo systemctl restart cloudflared-tunnel
url
```

## Licencia

Proyecto académico — Universidad Tecnológica del Perú (UTP)
