# 📋 Guía de Operaciones - MAO Odontología

## 🛡️ Mantenimiento de Seguridad y Datos

Este documento explica cómo mantener el sistema seguro y cumplir con la Ley 19.628 de Protección de Datos Personales.

---

## 📦 1. Backup de la Base de Datos

### ¿Qué hace?
Crea una copia de seguridad de todas las reservas en un archivo JSON con fecha.

### ¿Cuándo ejecutarlo?
- **Recomendado:** Cada semana (ej: todos los lunes)
- **Mínimo:** Cada mes

### ¿Cómo ejecutarlo?

**Opción A: Localmente**
```bash
cd backend
npm run backup
```

**Opción B: En Render (producción)**
1. Ve a https://dashboard.render.com
2. Selecciona tu servicio `maodental`
3. Ve a la pestaña **Shell**
4. Ejecuta:
```bash
npm run backup
```

### ¿Dónde se guardan los backups?
Los archivos se crean en: `backend/backups/backup-reservas-YYYY-MM-DD.json`

### ⚠️ Importante
- En Render free tier, los archivos se borran al redeployar
- **Debes descargar los backups** y guardarlos en tu computador o nube
- Copia el contenido del archivo JSON y guárdalo en un lugar seguro

---

## 🗑️ 2. Limpieza de Datos Antiguos

### ¿Qué hace?
Elimina automáticamente las reservas con más de 2 años de antigüedad (cumplimiento Ley 19.628).

### ¿Cuándo ejecutarlo?
- **Recomendado:** Cada mes
- **Opcional:** Cada 6 meses

### ¿Cómo ejecutarlo?

**Opción A: Localmente**
```bash
cd backend
npm run limpiar
```

**Opción B: En Render (producción)**
1. Ve a https://dashboard.render.com
2. Selecciona tu servicio `maodental`
3. Ve a la pestaña **Shell**
4. Ejecuta:
```bash
npm run limpiar
```

### ⚠️ Importante
- Esta acción **NO se puede deshacer**
- Antes de limpiar, **haz un backup** primero
- Los datos eliminados cumplen con la política de retención de 2 años

---

## 📧 3. Derechos ARCO (Ley 19.628)

### ¿Qué son los derechos ARCO?
Los pacientes tienen derecho a:
- **A**cceso: Saber qué datos tienes de ellos
- **R**ectificación: Corregir datos incorrectos
- **C**ancelación: Eliminar sus datos
- **O**posición: Oponerse al uso de sus datos

### Endpoint para solicitudes ARCO

**URL:** `POST /api/datos-solicitud`

**Body (JSON):**
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@email.com",
  "tipo": "acceso"
}
```

**Tipos válidos:**
- `acceso` - Solicitar copia de sus datos
- `rectificacion` - Corregir datos incorrectos
- `cancelacion` - Eliminar sus datos
- `oposicion` - Oponerse al tratamiento

**Respuesta:**
```json
{
  "ok": true,
  "mensaje": "Solicitud de acceso recibida. Te contactaremos en 15 días hábiles.",
  "referencia": "ARCO-1734567890"
}
```

### ⚠️ Importante
- Debes responder la solicitud en **máximo 15 días hábiles** (Ley 19.628)
- Guarda el número de referencia para seguimiento
- Actualmente solo registra la solicitud en logs (no envía email)

---

## 📝 4. Logs de Auditoría

### ¿Qué se registra automáticamente?

**Accesos a reservas:**
```
📋 Acceso a reservas desde IP: 192.168.1.1 a las 2026-12-06T10:30:00Z
```

**Nuevas reservas:**
```
📅 Nueva reserva: Juan Pérez (limpieza) para 2026-12-10 10:30 desde IP: 192.168.1.1
```

**Intentos no autorizados:**
```
⚠️ Intento de acceso no autorizado a /api/reservas desde IP: 192.168.1.1
```

**Solicitudes ARCO:**
```
📧 Solicitud ACCESO recibida de: Juan Pérez (juan@email.com)
```

### ¿Dónde ver los logs?
En Render: Dashboard → tu servicio → pestaña **Logs**

---

## 🔐 5. Acceso a Reservas (Admin)

### ¿Cómo ver las reservas?

**Con curl:**
```bash
curl -H "Authorization: Bearer TU_TOKEN" https://maodental.onrender.com/api/reservas
```

**Con Postman o similar:**
- Method: GET
- URL: `https://maodental.onrender.com/api/reservas`
- Header: `Authorization: Bearer TU_TOKEN`

### ⚠️ Importante
- Guarda tu token en un lugar seguro
- **Nunca** lo compartas ni lo subas a GitHub
- Si lo pierdes, créalo de nuevo en Render (Environment Variables)

---

## 📅 Calendario de Mantenimiento Sugerido

### Semanal
- [ ] Revisar logs de auditoría (accesos sospechosos)
- [ ] Verificar que las reservas se están guardando correctamente

### Mensual
- [ ] Ejecutar backup de la base de datos
- [ ] Revisar solicitudes ARCO pendientes
- [ ] Verificar que el endpoint de salud responde correctamente

### Cada 6 meses
- [ ] Ejecutar limpieza de datos antiguos (después de hacer backup)
- [ ] Revisar y actualizar documentos legales si es necesario
- [ ] Verificar que las dependencias están actualizadas (`npm audit`)

### Anual
- [ ] Revisar política de retención de datos
- [ ] Actualizar términos y condiciones si cambió la legislación
- [ ] Considerar upgrade a Render Starter para backups automáticos

---

## 🚨 Incidentes de Seguridad

### ¿Qué hacer si detectas un acceso no autorizado?

1. **Revisa los logs** en Render para ver la IP y hora
2. **Cambia el ADMIN_TOKEN** inmediatamente en Render
3. **Verifica** que no se hayan filtrado datos
4. **Documenta** el incidente con fecha y detalles
5. **Notifica** a las autoridades si es necesario (Ley 21.719)

### ¿Qué hacer si un paciente reporta fuga de datos?

1. **Investiga** el reporte inmediatamente
2. **Revisa logs** de accesos recientes
3. **Notifica** al paciente en máximo 3 días (Ley 21.719)
4. **Documenta** todas las acciones tomadas
5. **Considera** notificar a la Agencia de Protección de Datos

---

## 📞 Soporte y Contactos

**Desarrollador:** [Tu nombre/email]  
**Clínica:** odontologia.mao@gmail.com | +56 9 4860 3194  
**Render Dashboard:** https://dashboard.render.com  
**GitHub Repo:** https://github.com/Oliver3-maker/mao-odontologia  

---

## 📚 Referencias Legales

- **Ley 19.628:** Protección de la Vida Privada
- **Ley 21.719:** Modernización del Estado (actualización 2024)
- **Ley 19.496:** Protección al Consumidor
- **Ley 20.584:** Derechos y Deberes de los Pacientes

---

*Última actualización: 6 de diciembre de 2026*
