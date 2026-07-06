# Setup Detallado

## Requisitos

- Node.js 18+
- PostgreSQL 14+
- Navegador con cámara (Chrome/Edge/Firefox)
- npm

## 1. Base de datos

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

## 2. Backend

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
```

> No uses `FRONTEND_URL` — el CORS acepta cualquier origen (detrás de nginx).

```bash
node server.js
# Backend corriendo en http://localhost:3000
```

## 3. Frontend

```bash
cd frontend
npm install

echo "GENERATE_SOURCEMAP=false" > .env

PORT=3001 npm start
# Abrir http://localhost:3001
```

## 4. Modelos face-api.js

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

## 5. TURN server (opcional, para WebRTC en redes restrictivas)

Para que WebRTC funcione en redes con NAT simétrico (ej. datos móviles), instalar Coturn en la VM:

```bash
sudo apt install coturn -y
```

Editar `/etc/turnserver.conf`:

```ini
listening-port=3478
fingerprint
lt-cred-mech
user=clinica:Clinica2024Turn
realm=clinica-medicaperu.com
```

Luego setear en el build del frontend:

```bash
REACT_APP_TURN_URL=turn:57.156.67.91:3478
REACT_APP_TURN_USER=clinica
REACT_APP_TURN_CREDENTIAL=Clinica2024Turn
```

## Despliegue en producción

### Estructura Nginx

```
root /var/www/html/;          → frontend build
location /api/ {              → proxy_pass http://localhost:3000
    proxy_set_header Host $host;
}
location /socket.io/ {        → proxy_pass http://localhost:3000
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}
location / {                  → static files
    try_files $uri $uri/ /index.html;
}
```

### frontend build + rsync

```bash
cd frontend
npm run build
rsync -avh build/ ubuntu@57.156.67.91:/var/www/html/
```

### backend pull + restart

```bash
ssh ubuntu@57.156.67.91
cd ~/clinica-medicaperu
git pull origin main
sudo systemctl restart clinica-backend
```
