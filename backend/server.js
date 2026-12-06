import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import pg from 'pg';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'mao2026admin';
const rateLimit = new Map();

const app = express();
const PORT = process.env.PORT || 3000;

const PROJECT_ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data', 'bookings.json');

app.use(cors());
app.use(express.json());

const PUBLIC_ASSETS = {
  '/': ['index.html', 'text/html', 'no-cache'],
  '/index.html': ['index.html', 'text/html', 'no-cache'],
  '/styles.css': ['styles.css', 'text/css', 'public, max-age=31536000, immutable'],
  '/script.js': ['script.js', 'application/javascript', 'public, max-age=31536000, immutable'],
  '/logo_mao_transparente.png': ['logo_mao_transparente.png', 'image/png', 'public, max-age=31536000, immutable'],
  '/politica-privacidad.html': ['politica-privacidad.html', 'text/html', 'public, max-age=3600'],
  '/terminos-condiciones.html': ['terminos-condiciones.html', 'text/html', 'public, max-age=3600']
};

app.get('/imagenes/:file', (req, res) => {
  const ext = path.extname(req.params.file).toLowerCase();
  const type = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  res.type(type).set('Cache-Control', 'public, max-age=31536000, immutable')
    .sendFile(path.join(PROJECT_ROOT, 'imagenes', path.basename(req.params.file)));
});

for (const [route, [file, type, cache]] of Object.entries(PUBLIC_ASSETS)) {
  app.get(route, (req, res) => {
    res.type(type).set('Cache-Control', cache).sendFile(path.join(PROJECT_ROOT, file));
  });
}

const usePostgres = Boolean(process.env.DATABASE_URL);

let pool = null;
if (usePostgres) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
}

async function ensureTable() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reservas (
      id BIGSERIAL PRIMARY KEY,
      nombre TEXT NOT NULL,
      telefono TEXT NOT NULL,
      email TEXT,
      servicio TEXT NOT NULL,
      fecha DATE NOT NULL,
      hora TIME NOT NULL,
      mensaje TEXT,
      creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

function loadBookings() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function saveBookings(bookings) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(bookings, null, 2));
}

async function listBookings() {
  if (pool) {
    const { rows } = await pool.query('SELECT * FROM reservas ORDER BY creado_en DESC');
    return rows.map(r => ({
      id: r.id,
      name: r.nombre,
      phone: r.telefono,
      email: r.email,
      service: r.servicio,
      date: r.fecha.toISOString().slice(0, 10),
      time: r.hora.toString().slice(0, 5),
      message: r.mensaje,
      createdAt: r.creado_en.toISOString()
    }));
  }
  return loadBookings();
}

async function createBooking(booking) {
  if (pool) {
    const { rows } = await pool.query(
      `INSERT INTO reservas (nombre, telefono, email, servicio, fecha, hora, mensaje)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, creado_en`,
      [booking.name, booking.phone, booking.email || null, booking.service, booking.date, booking.time, booking.message || null]
    );
    const row = rows[0];
    return { ...booking, id: row.id, createdAt: row.creado_en.toISOString() };
  }
  const bookings = loadBookings();
  bookings.push(booking);
  saveBookings(bookings);
  return booking;
}

app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok', mensaje: '¡El backend de MAO funciona!', baseDeDatos: usePostgres ? 'postgres' : 'json' });
});

app.get('/api/servicios', (req, res) => {
  res.json([
    { id: 1, nombre: 'Limpieza dental', precio: '$500' },
    { id: 2, nombre: 'Ortodoncia', precio: 'Desde $1500' },
    { id: 3, nombre: 'Implantes', precio: 'Desde $2000' },
    { id: 4, nombre: 'Blanqueamiento', precio: '$800' }
  ]);
});

app.get('/api/reservas', async (req, res) => {
  const token = req.headers['authorization']?.replace('Bearer ', '');
  if (token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'No autorizado. Se requiere token de administrador.' });
  }
  try {
    res.json(await listBookings());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudieron obtener las reservas.' });
  }
});

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

app.use('/api/reservas', (req, res, next) => {
  const now = Date.now();
  const last = rateLimit.get(req.ip) || 0;
  if (now - last < 1000) {
    return res.status(429).json({ error: 'Demasiadas solicitudes. Espera un momento e intenta de nuevo.' });
  }
  rateLimit.set(req.ip, now);
  next();
});

app.post('/api/reservas', async (req, res) => {
  const name = clean(req.body?.name);
  const phone = clean(req.body?.phone);
  const email = clean(req.body?.email);
  const service = clean(req.body?.service);
  const date = clean(req.body?.date);
  const time = clean(req.body?.time);
  const message = clean(req.body?.message);

  if (!name || !phone || !service || !date || !time) {
    return res.status(400).json({
      error: 'Faltan campos obligatorios (nombre, teléfono, servicio, fecha y hora).'
    });
  }

  if (name.length > 100 || phone.length > 30 || service.length > 60 || message.length > 500) {
    return res.status(400).json({ error: 'Alguno de los campos excede el largo permitido.' });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'El email no es válido.' });
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return res.status(400).json({ error: 'La fecha o la hora no tienen un formato válido.' });
  }

  const booking = {
    id: usePostgres ? null : Date.now(),
    name,
    phone,
    email,
    service,
    date,
    time,
    message,
    createdAt: new Date().toISOString()
  };

  try {
    const created = await createBooking(booking);
    res.status(201).json({ ok: true, mensaje: 'Reserva creada correctamente.', reserva: created });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo guardar la reserva.' });
  }
});

ensureTable().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
    console.log(`Frontend: http://localhost:${PORT}`);
    console.log(`API de salud: http://localhost:${PORT}/api/salud`);
    console.log(`Base de datos: ${usePostgres ? 'PostgreSQL' : 'JSON (local)'}`);
  });
}).catch((err) => {
  console.error('Error al conectar con la base de datos:', err);
  process.exit(1);
});