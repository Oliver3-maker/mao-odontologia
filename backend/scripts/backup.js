import pg from 'pg';
import fs from 'fs';
import path from 'path';

const { Pool } = pg;

// Conectar a la base de datos
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: true }
});

async function backup() {
  console.log('🔄 Iniciando backup de reservas...');
  const start = Date.now();

  try {
    // Obtener todas las reservas
    const { rows } = await pool.query('SELECT * FROM reservas ORDER BY creado_en DESC');

    const backupData = {
      fecha: new Date().toISOString(),
      total: rows.length,
      reservas: rows.map(r => ({
        id: r.id,
        nombre: r.nombre,
        telefono: r.telefono,
        email: r.email,
        servicio: r.servicio,
        fecha: r.fecha?.toISOString?.()?.slice(0, 10) || r.fecha,
        hora: r.hora?.toString?.()?.slice(0, 5) || r.hora,
        mensaje: r.mensaje,
        creado_en: r.creado_en?.toISOString?.() || r.creado_en
      }))
    };

    // Crear carpeta de backups si no existe
    const backupDir = path.join(process.cwd(), 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Guardar archivo con fecha en el nombre
    const fecha = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `backup-reservas-${fecha}.json`;
    const filepath = path.join(backupDir, filename);

    fs.writeFileSync(filepath, JSON.stringify(backupData, null, 2), 'utf-8');

    const duration = ((Date.now() - start) / 1000).toFixed(2);
    console.log(`✅ Backup completado en ${duration}s`);
    console.log(`📁 Archivo: ${filepath}`);
    console.log(`📊 Total de reservas: ${backupData.total}`);

  } catch (err) {
    console.error('❌ Error durante el backup:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

backup();
