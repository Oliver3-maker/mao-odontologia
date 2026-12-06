@echo off
echo ========================================
echo PRUEBAS DE DEPLOY - MAO Odontologia
echo ========================================
echo.

echo 1. Abriendo documentos legales en el navegador...
start https://maodental.onrender.com/politica-privacidad.html
timeout /t 2 >nul
start https://maodental.onrender.com/terminos-condiciones.html
timeout /t 2 >nul

echo.
echo 2. Probando /api/salud (debe funcionar)...
curl https://maodental.onrender.com/api/salud
echo.
echo.

echo 3. Probando /api/reservas SIN token (debe fallar)...
curl https://maodental.onrender.com/api/reservas
echo.
echo.

echo 4. Probando /api/reservas CON token correcto...
echo IMPORTANTE: Reemplaza 'MaO_d3nt4l_2026_s3cr3t!' con tu token real de Render
curl -H "Authorization: Bearer MaO_d3nt4l_2026_s3cr3t!" https://maodental.onrender.com/api/reservas
echo.
echo.

echo 5. Probando /api/reservas con token INCORRECTO (debe fallar)...
curl -H "Authorization: Bearer token-incorrecto" https://maodental.onrender.com/api/reservas
echo.
echo.

echo 6. Abriendo pagina principal en el navegador...
start https://maodental.onrender.com

echo.
echo ========================================
echo PRUEBAS COMPLETADAS
echo ========================================
echo.
echo Verifica manualmente:
echo - Los documentos legales se ven bien
echo - El checkbox aparece en el formulario
echo - El disclaimer aparece en el footer
echo - /api/reservas esta protegida
echo.
pause
