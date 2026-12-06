# 🧪 GUÍA DE PRUEBAS - Implementación Legal y Seguridad

## ✅ VERIFICACIONES COMPLETADAS (Local)

### Archivos Creados
- ✓ `politica-privacidad.html` - Documento de 11 secciones
- ✓ `terminos-condiciones.html` - Documento de 12 secciones
- ✓ `.env.example` - Actualizado con ADMIN_TOKEN

### Archivos Modificados
- ✓ `index.html` - Checkbox de consentimiento agregado (línea 691-696)
- ✓ `index.html` - Disclaimer en footer agregado (línea 933)
- ✓ `index.html` - Links a documentos legales (líneas 937-938)
- ✓ `styles.css` - Estilos para checkbox y disclaimer agregados
- ✓ `backend/server.js` - Protección de /api/reservas con ADMIN_TOKEN
- ✓ `backend/server.js` - Rutas para archivos legales agregadas
- ✓ `render.yaml` - Variable ADMIN_TOKEN configurada

---

## 📋 PRUEBAS A REALIZAR

### FASE 1: Pruebas Locales (antes de subir a GitHub)

#### 1.1 Verificar que los documentos legales se visualicen
```bash
# Abre en tu navegador estos archivos:
start politica-privacidad.html
start terminos-condiciones.html
```

**✅ Debe verificar:**
- [ ] Se abren correctamente en el navegador
- [ ] El diseño es responsive (se ve bien en móvil y desktop)
- [ ] Los enlaces "Volver al sitio web" funcionan
- [ ] Los enlaces entre documentos funcionan (Política ↔ Términos)
- [ ] Todo el texto es legible y profesional

#### 1.2 Verificar el checkbox de consentimiento
```bash
# Abre index.html en el navegador
start index.html
```

**✅ Debe verificar:**
- [ ] Desplázate hasta la sección "Reservar Cita"
- [ ] El checkbox aparece ANTES del botón "Confirmar Reserva"
- [ ] El texto del checkbox es visible y legible
- [ ] Los enlaces "Política de Privacidad" y "Términos y Condiciones" funcionan
- [ ] Los enlaces se abren en nueva pestaña (target="_blank")
- [ ] El checkbox es obligatorio (no puedes enviar sin marcarlo)

#### 1.3 Verificar el disclaimer en el footer
**✅ Debe verificar:**
- [ ] Desplázate hasta el footer de la página
- [ ] El disclaimer aparece ANTES de los enlaces legales
- [ ] El texto es visible y legible (aunque más pequeño)
- [ ] El estilo es consistente con el resto del diseño

#### 1.4 Verificar los links del footer
**✅ Debe verificar:**
- [ ] "Política de Privacidad" lleva a politica-privacidad.html
- [ ] "Términos y Condiciones" lleva a terminos-condiciones.html
- [ ] Ambos enlaces funcionan correctamente

#### 1.5 Probar el formulario de reserva
**✅ Debe verificar:**
- [ ] Llena todos los campos del formulario
- [ ] Intenta enviar SIN marcar el checkbox → Debe fallar
- [ ] Marca el checkbox → Ahora sí puede enviar
- [ ] El mensaje de éxito aparece correctamente

---

### FASE 2: Subir cambios a GitHub

```bash
# Agregar todos los cambios
git add .

# Commit con mensaje descriptivo
git commit -m "✨ Implementación de documentos legales y protección de datos

- Agregada Política de Privacidad (Ley 19.628)
- Agregados Términos y Condiciones
- Checkbox de consentimiento en formulario de reservas
- Disclaimer en footer para protección legal
- Protección de /api/reservas con ADMIN_TOKEN
- Actualización de render.yaml con nueva variable de entorno"

# Push a GitHub
git push origin main
```

**✅ Debe verificar:**
- [ ] El push se completó sin errores
- [ ] Los nuevos archivos aparecen en GitHub
- [ ] Render detectó el cambio automáticamente

---

### FASE 3: Configurar Render (CRÍTICO)

#### 3.1 Agregar ADMIN_TOKEN en Render
1. Ve a https://dashboard.render.com
2. Selecciona tu servicio `maodental`
3. Ve a **Environment** → **Environment Variables**
4. Haz clic en **Add Environment Variable**
5. Completa:
   - **Key:** `ADMIN_TOKEN`
   - **Value:** `MaO_d3nt4l_2026_s3cr3t!` (o el token que elijas)
6. Haz clic en **Save Changes**
7. Render se redeployará automáticamente

**⚠️ IMPORTANTE:** 
- Guarda este token en un lugar seguro (LastPass, 1Password, etc.)
- NO lo compartas públicamente
- NO lo subas a GitHub

#### 3.2 Esperar el deploy
```bash
# Ver logs de Render en tiempo real
# (En el dashboard de Render puedes ver el progreso)
```

**✅ Debe verificar:**
- [ ] El deploy se completó sin errores (Build successful)
- [ ] El servicio está corriendo (Status: Live)
- [ ] No hay errores en los logs

---

### FASE 4: Pruebas en Producción (Después del Deploy)

#### 4.1 Verificar que los documentos legales estén online
```bash
# Abre en el navegador:
https://maodental.onrender.com/politica-privacidad.html
https://maodental.onrender.com/terminos-condiciones.html
```

**✅ Debe verificar:**
- [ ] Ambos documentos se cargan correctamente
- [ ] El diseño se ve profesional
- [ ] Todos los enlaces funcionan
- [ ] La navegación "Volver al sitio web" funciona

#### 4.2 Verificar el checkbox en producción
```bash
# Abre:
https://maodental.onrender.com
```

**✅ Debe verificar:**
- [ ] El checkbox aparece en el formulario de reservas
- [ ] Los enlaces a documentos legales funcionan
- [ ] No puedes enviar el formulario sin marcar el checkbox
- [ ] El diseño se ve bien en móvil y desktop

#### 4.3 Verificar el disclaimer en producción
**✅ Debe verificar:**
- [ ] El disclaimer aparece en el footer
- [ ] Los enlaces legales funcionan
- [ ] Todo se ve profesional

---

### FASE 5: Pruebas de Seguridad (CRÍTICO)

#### 5.1 Probar que /api/reservas está protegida

**Prueba 1: Sin token (debe fallar)**
```bash
curl https://maodental.onrender.com/api/reservas
```

**✅ Respuesta esperada:**
```json
{"error":"No autorizado. Se requiere token de administrador."}
```
**Código HTTP:** 401

#### 5.2 Probar con token correcto (debe funcionar)
```bash
curl -H "Authorization: Bearer MaO_d3nt4l_2026_s3cr3t!" https://maodental.onrender.com/api/reservas
```

**✅ Respuesta esperada:**
```json
[
  {
    "id": 1794783236408,
    "name": "oliver becerra",
    "phone": "+56948838678",
    "email": "sergeoliver3@gmail.com",
    "service": "ortodoncia",
    "date": "2026-11-16",
    "time": "16:30",
    "message": "",
    "createdAt": "2026-11-15T22:53:56.408Z"
  }
]
```
**Código HTTP:** 200

#### 5.3 Probar con token incorrecto (debe fallar)
```bash
curl -H "Authorization: Bearer token-incorrecto" https://maodental.onrender.com/api/reservas
```

**✅ Respuesta esperada:**
```json
{"error":"No autorizado. Se requiere token de administrador."}
```
**Código HTTP:** 401

#### 5.4 Probar la ruta de salud (debe funcionar sin token)
```bash
curl https://maodental.onrender.com/api/salud
```

**✅ Respuesta esperada:**
```json
{
  "estado":"ok",
  "mensaje":"¡El backend de MAO funciona!",
  "baseDeDatos":"json"
}
```
**Código HTTP:** 200

---

### FASE 6: Pruebas Legales Completas

#### 6.1 Verificar cumplimiento Ley 19.628 (Datos Personales)
**✅ Checklist:**
- [ ] Política de Privacidad visible y accesible
- [ ] Checkbox de consentimiento obligatorio
- [ ] Información clara sobre qué datos se recopilan
- [ ] Finalidad del tratamiento explicada
- [ ] Derechos ARCO mencionados
- [ ] Datos de contacto del responsable visibles

#### 6.2 Verificar cumplimiento Ley 19.496 (Consumidor)
**✅ Checklist:**
- [ ] Términos y Condiciones visibles
- [ ] Información de la empresa completa
- [ ] Datos de contacto claros
- [ ] Descargo de responsabilidad presente
- [ ] No hay publicidad engañosa

#### 6.3 Verificar cumplimiento Ley 20.584 (Pacientes - parte web)
**✅ Checklist:**
- [ ] Disclaimer médico presente
- [ ] Se aclara que la web no reemplaza consulta profesional
- [ ] No se hacen diagnósticos online
- [ ] No se prometen resultados garantizados

---

### FASE 7: Pruebas de Funcionalidad Completa

#### 7.1 Flujo completo de reserva
1. Abre https://maodental.onrender.com
2. Desplázate hasta "Reservar Cita"
3. Llena el formulario:
   - Nombre: "Juan Pérez"
   - Teléfono: "+56912345678"
   - Email: "juan@test.com"
   - Servicio: "Limpieza Dental"
   - Fecha: (elige una fecha futura)
   - Hora: "10:30"
   - Mensaje: "Primera consulta"
   - **Marca el checkbox de privacidad**
4. Haz clic en "Confirmar Reserva"
5. **✅ Debe aparecer el modal de éxito**

#### 7.2 Verificar que la reserva se guardó
```bash
curl -H "Authorization: Bearer MaO_d3nt4l_2026_s3cr3t!" https://maodental.onrender.com/api/reservas
```

**✅ Debe aparecer la nueva reserva en la lista**

#### 7.3 Probar el chatbot
**✅ Debe verificar:**
- [ ] El chatbot se abre correctamente
- [ ] Las opciones funcionan
- [ ] El enlace a WhatsApp funciona
- [ ] La información es precisa

---

### FASE 8: Pruebas Responsive

#### 8.1 Probar en diferentes dispositivos
**✅ Debe verificar en móvil (375px):**
- [ ] El checkbox se ve bien
- [ ] El disclaimer es legible
- [ ] Los documentos legales son legibles
- [ ] El formulario funciona correctamente

**✅ Debe verificar en tablet (768px):**
- [ ] Todo se adapta correctamente
- [ ] El diseño es consistente

**✅ Debe verificar en desktop (1920px):**
- [ ] El diseño es profesional
- [ ] No hay elementos cortados
- [ ] La navegación funciona perfectamente

---

## 🚨 PROBLEMAS COMUNES Y SOLUCIONES

### Problema 1: "Los documentos legales no se cargan"
**Solución:**
- Verifica que los archivos estén en la raíz del proyecto
- Verifica que `server.js` tenga las rutas configuradas
- Revisa los logs de Render para ver errores

### Problema 2: "El checkbox no aparece"
**Solución:**
- Verifica que el CSS se cargó correctamente
- Limpia la caché del navegador (Ctrl+F5)
- Verifica que el HTML tiene el checkbox correctamente

### Problema 3: "/api/reservas sigue siendo pública"
**Solución:**
- Verifica que agregaste `ADMIN_TOKEN` en Render
- Verifica que el deploy se completó
- Revisa los logs de Render

### Problema 4: "El token no funciona"
**Solución:**
- Verifica que el token en Render sea exactamente el mismo
- Asegúrate de incluir "Bearer " antes del token
- Verifica que no haya espacios extra

### Problema 5: "Los enlaces legales no funcionan"
**Solución:**
- Verifica que los archivos HTML estén en la raíz
- Verifica que las rutas en `server.js` estén correctas
- Limpia la caché del navegador

---

## 📊 RESULTADO FINAL ESPERADO

Si todas las pruebas pasan, tu proyecto ahora:

✅ **Legal:**
- Cumple con Ley 19.628 (Datos Personales)
- Cumple con Ley 19.496 (Consumidor)
- Cumple con Ley 20.584 (Pacientes - parte web)
- Tiene descargo de responsabilidad
- Tiene consentimiento informado

✅ **Seguro:**
- Las reservas están protegidas con token
- Los datos de pacientes no son públicos
- Solo tú puedes acceder a las reservas
- La API está protegida

✅ **Profesional:**
- Documentos legales bien presentados
- Diseño consistente
- Transparencia con los pacientes
- Cumplimiento normativo visible

---

## 🎯 SIGUIENTE PASO

Una vez que todas las pruebas pasen correctamente, puedes enviarme el prompt de seguridad para continuar mejorando el proyecto.

**¡Buena suerte con las pruebas! 💚**
