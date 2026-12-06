import helmet from 'helmet';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import pg from 'pg';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Token de administrador: OBLIGATORIO configurar en entorno (Render)
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
if (!ADMIN_TOKEN) {
  console.error('❌ ERROR: ADMIN_TOKEN no está configurado.');
  process.exit(1);
}

// Rate limiting mejorado: 5 solicitudes por IP cada 15 minutos
const rateLimit = new Map();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000;
const MAX_REQUESTS = 5;

// Limpiar el mapa cada hora
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of rateLimit.entries()) {
    if (now - data.timestamp > RATE_LIMIT_WINDOW) {
      rateLimit.delete(ip);
    }
  }
}, 60 * 60 * 1000);

const app = express();
const PORT = process.env.PORT || 3000;

const PROJECT_ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data', 'bookings.json');

app.use(cors());
app.use(express.json());

// Helmet: cabeceras de seguridad (CSP, HSTS, X-Frame-Options, etc.)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com", "https://ka-f.fontawesome.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com", "data:"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://wa.me"],
      frameSrc: ["'self'", "https://www.google.com"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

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
    ssl: { rejectUnauthorized: true }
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
    console.warn(`⚠️ Intento de acceso no autorizado a /api/reservas desde IP: ${req.ip}`);
    return res.status(401).json({ error: 'No autorizado. Se requiere token de administrador.' });
  }
  try {
    // Log de auditoría: acceso exitoso
    console.log(`📋 Acceso a reservas desde IP: ${req.ip} a las ${new Date().toISOString()}`);
    res.json(await listBookings());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudieron obtener las reservas.' });
  }
});

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

app.use('/api/reservas', (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  const data = rateLimit.get(ip) || { count: 0, timestamp: now };

  // Resetear si pasó la ventana de 15 minutos
  if (now - data.timestamp > RATE_LIMIT_WINDOW) {
    data.count = 0;
    data.timestamp = now;
  }

  data.count++;
  rateLimit.set(ip, data);

  if (data.count > MAX_REQUESTS) {
    return res.status(429).json({ 
      error: 'Demasiadas solicitudes. Intenta de nuevo en 15 minutos.' 
    });
  }

  next();
});

app.post('/api/reservas', async (req, res) => {
  // Validar honeypot (anti-bots)
  if (req.body?.website) {
    return res.status(400).json({ error: 'Error en el formulario.' });
  }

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

  // Validar consentimiento de privacidad (OBLIGATORIO)
  const privacyConsent = req.body?.privacyConsent;
  if (privacyConsent !== true && privacyConsent !== 'true' && privacyConsent !== 'on') {
    return res.status(400).json({ 
      error: 'Debes aceptar la Política de Privacidad y los Términos y Condiciones.' 
    });
  }

  // Validar que la fecha sea hoy o futura
  const bookingDate = new Date(date + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (bookingDate < today) {
    return res.status(400).json({ error: 'La fecha debe ser hoy o futura.' });
  }

  // Validar que no sea más de 3 meses en el futuro
  const maxDate = new Date(today);
  maxDate.setMonth(maxDate.getMonth() + 3);
  if (bookingDate > maxDate) {
    return res.status(400).json({ error: 'La fecha no puede ser más de 3 meses en el futuro.' });
  }

  // Validar hora dentro del rango de atención (10:30 - 19:00)
  const [hours, minutes] = time.split(':').map(Number);
  const timeInMinutes = hours * 60 + minutes;
  if (timeInMinutes < 630 || timeInMinutes > 1140) {
    return res.status(400).json({ error: 'La hora debe estar entre 10:30 y 19:00.' });
  }

  // Validar servicio válido
  const validServices = ['limpieza', 'ortodoncia', 'implantes', 'blanqueamiento', 'endodoncia', 'carillas', 'odontopediatria', 'urgencia', 'consulta'];
  if (!validServices.includes(service.toLowerCase())) {
    return res.status(400).json({ error: 'Servicio no válido.' });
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
    console.log(`📅 Nueva reserva: ${name} (${service}) para ${date} ${time} desde IP: ${req.ip}`);
    res.status(201).json({ ok: true, mensaje: 'Reserva creada correctamente.', reserva: created });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo guardar la reserva.' });
  }
});

// Endpoint para derechos ARCO (Ley 19.628)
app.post('/api/datos-solicitud', async (req, res) => {
  const { email, tipo, nombre } = req.body;

  // Validaciones básicas
  if (!email || !nombre) {
    return res.status(400).json({ error: 'Email y nombre son obligatorios.' });
  }

  if (!['acceso', 'rectificacion', 'cancelacion', 'oposicion'].includes(tipo?.toLowerCase())) {
    return res.status(400).json({ 
      error: 'Tipo de solicitud inválido. Debe ser: acceso, rectificacion, cancelacion u oposicion.' 
    });
  }

  // Log de la solicitud
  console.log(`📧 Solicitud ${tipo.toUpperCase()} recibida de: ${nombre} (${email})`);

  // En producción, esto enviaría un email a la clínica
  // Por ahora, registramos la solicitud en consola
  res.json({ 
    ok: true, 
    mensaje: `Solicitud de ${tipo} recibida. Te contactaremos en 15 días hábiles al correo proporcionado.`,
    referencia: `ARCO-${Date.now()}`
  });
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