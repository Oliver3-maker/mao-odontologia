import pg from 'pg';

const { Pool } = pg;

// Conectar a la base de datos
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: true }
});

async function limpiarDatosAntiguos() {
  console.log('🔄 Iniciando limpieza de datos antiguos (más de 2 años)...');
  const start = Date.now();

  try {
    // Calcular fecha de 2 años atrás
    const dosAniosAtras = new Date();
    dosAniosAtras.setFullYear(dosAniosAtras.getFullYear() - 2);

    // Eliminar reservas antiguas
    const result = await pool.query(
      'DELETE FROM reservas WHERE creado_en < $1 RETURNING id, nombre, creado_en',
      [dosAniosAtras]
    );

    const duration = ((Date.now() - start) / 1000).toFixed(2);
    
    if (result.rowCount > 0) {
      console.log(`🗑️ Eliminadas ${result.rowCount} reservas antiguas en ${duration}s`);
      console.log('📋 Reservas eliminadas:');
      result.rows.forEach(r => {
        console.log(`   - ID ${r.id}: ${r.nombre} (${r.creado_en?.toISOString?.()?.slice(0, 10) || r.creado_en})`);
      });
    } else {
      console.log('✅ No hay reservas antiguas para eliminar');
    }

  } catch (err) {
    console.error('❌ Error durante la limpieza:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

limpiarDatosAntiguos();
