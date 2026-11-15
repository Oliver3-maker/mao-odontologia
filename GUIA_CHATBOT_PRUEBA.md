# 🤖 Chatbot de Prueba - MAO Odontología

## ✅ ¡Listo para probar!

El chatbot ahora funciona **completamente dentro de la web** en modo de prueba. No necesitas configurar WhatsApp Business para probarlo.

---

## 🧪 Cómo probarlo

### 1. Abre el sitio web
Abre `index.html` en tu navegador (puedes hacer doble clic en el archivo).

### 2. Busca el botón del chatbot
Verás un botón flotante verde con un ícono de chat en la **esquina inferior derecha** de la pantalla.

### 3. Haz clic en el botón
Se abrirá el panel del chatbot con:
- Logo de MAO
- Mensaje de bienvenida
- 6 opciones para elegir

### 4. Prueba las opciones

#### 📅 **Agendar una cita**
- Muestra información sobre cómo agendar
- Ofrece 3 opciones: WhatsApp, formulario web, o llamada
- Si eliges "WhatsApp", te redirige a WhatsApp con un mensaje pre-armado
- Si eliges "formulario", te lleva al formulario de reserva
- Si eliges "llamar", inicia una llamada telefónica

#### 🦷 **Ver servicios y precios**
- Muestra lista completa de servicios con precios
- Ofrece opciones para agendar o ver horarios

#### 🕐 **Horarios y ubicación**
- Muestra horarios de atención
- Dirección completa
- Ofrece opción para agendar

#### 🚨 **Urgencia dental**
- Información de emergencia
- Opciones de contacto inmediato: WhatsApp o llamar

#### 👩‍⚕️ **Conocer al equipo**
- Información de las doctoras
- Experiencia y especialidades
- Opciones para agendar o ver servicios

#### 💬 **Hablar con un asesor**
- Redirige directamente a WhatsApp
- Mensaje pre-armado para consultas generales

---

## 🎨 Características del chatbot

### ✅ Funcionalidades
- **Respuestas automáticas** con información real de la clínica
- **Botones de seguimiento** después de cada respuesta
- **Animaciones suaves** al abrir/cerrar y mostrar mensajes
- **Compatible con dark mode** (prueba el botón de luna en el header)
- **Responsive** - se adapta a móviles y tablets
- **Badge "¡Hola!"** que aparece después de 3 segundos
- **Animación pulsante** en el botón para llamar la atención

### 🎯 Experiencia de usuario
1. El usuario ve el botón flotante
2. Hace clic y se abre el chat
3. Elige una opción
4. Ve la respuesta del bot con información completa
5. Puede seguir explorando o contactar por WhatsApp/formulario/teléfono

---

## 🔄 Diferencias con la versión final (WhatsApp Business)

### Versión actual (prueba web):
- ✅ Todo funciona en la web
- ✅ Respuestas predefinidas con información completa
- ✅ Usuario puede navegar por las opciones
- ✅ Solo redirige a WhatsApp cuando el usuario lo elige
- ❌ No tiene respuestas automáticas en WhatsApp

### Versión final (WhatsApp Business):
- ✅ Respuestas automáticas en WhatsApp
- ✅ Mensaje de bienvenida al contactar
- ✅ Mensaje de ausencia fuera de horario
- ✅ Respuestas rápidas con atajos (/servicios, /horarios, etc.)
- ✅ Etiquetas para organizar conversaciones
- ✅ Catálogo de servicios

---

## 🚀 Siguientes pasos

### Opción 1: Seguir con la versión web (recomendado para empezar)
- **Pros:** Gratis, fácil de mantener, no requiere configuración
- **Contras:** El usuario tiene que contactar manualmente después
- **Ideal para:** Empezar rápido sin complicaciones

### Opción 2: Migrar a WhatsApp Business
- **Pros:** Automatización completa, mejor experiencia
- **Contras:** Requiere configurar WhatsApp Business en el teléfono
- **Ideal para:** Cuando ya tengas tiempo de configurar todo

**Para migrar a WhatsApp Business:**
1. Sigue la guía en `CONFIGURACION_WHATSAPP_BUSINESS.md`
2. Configura las respuestas rápidas
3. Avisa cuando estés listo y cambiamos el chatbot para que redirija directamente a WhatsApp

---

## 💡 Consejos para probar

### Prueba en diferentes dispositivos:
- **Desktop:** Abre `index.html` en Chrome, Firefox o Edge
- **Móvil:** Sube la web a un hosting temporal o usa ngrok para probar en tu celular

### Prueba el dark mode:
1. Haz clic en el ícono de luna 🌙 en el header
2. Abre el chatbot
3. Verifica que los colores se adapten correctamente

### Prueba la responsividad:
1. Redimensiona la ventana del navegador
2. En móvil, el chatbot ocupa todo el ancho disponible
3. Verifica que los botones sean fáciles de tocar

---

## 🐛 Solución de problemas

### El chatbot no aparece
- Verifica que `script.js` esté cargado al final del `index.html`
- Abre la consola del navegador (F12) y busca errores

### Los estilos se ven mal
- Verifica que `styles.css` esté cargado
- Limpia la caché del navegador (Ctrl + F5)

### Los botones no funcionan
- Abre la consola del navegador (F12)
- Busca errores de JavaScript
- Verifica que el archivo `script.js` esté actualizado

---

## 📝 Archivos modificados

- ✅ `index.html` - Widget del chatbot agregado
- ✅ `styles.css` - Estilos del chatbot (con dark mode)
- ✅ `script.js` - Lógica del chatbot de prueba

## 📄 Archivos de documentación

- `CONFIGURACION_WHATSAPP_BUSINESS.md` - Guía completa para WhatsApp Business
- `GUIA_CHATBOT_PRUEBA.md` - Esta guía (cómo probar el chatbot)

---

**¡Disfruta probando tu chatbot!** 🦷✨

Cuando estés listo para migrar a WhatsApp Business, avísame y te ayudo con la transición.
