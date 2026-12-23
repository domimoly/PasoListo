@echo off
setlocal
cd /d "%~dp0"

where java >nul 2>nul || (echo Falta instalar Java 17 o superior. & pause & exit /b 1)
where npm >nul 2>nul || (echo Falta instalar Node.js 22 o superior. & pause & exit /b 1)
netstat -ano | findstr /r /c:":8080 .*LISTENING" >nul && (echo PasoListo ya esta abierto en http://localhost:8080, o el puerto 8080 esta ocupado. & pause & exit /b 1)

echo [1 de 3] Preparando la pagina...
if not exist frontend\node_modules call npm --prefix frontend ci || (pause & exit /b 1)
call npm --prefix frontend run build || (pause & exit /b 1)
if exist backend\ms-gateway\src\main\resources\static rmdir /S /Q backend\ms-gateway\src\main\resources\static
xcopy /E /I /Y /Q frontend\dist backend\ms-gateway\src\main\resources\static >nul

echo [2 de 3] Compilando los microservicios...
cd backend
call mvnw.cmd -q package -DskipTests || (pause & exit /b 1)

echo [3 de 3] Encendiendo los microservicios...
if not exist registros mkdir registros
for %%s in (ms-eureka ms-seguridad ms-identidad ms-documentos ms-vehiculos ms-notificaciones ms-reportes ms-gateway) do (
  start "" /b java -Xmx192m -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -jar %%s\target\%%s.jar --spring.profiles.active=demo > registros\%%s.log 2>&1
)

set intentos=0
:esperar
curl -s -f -o nul http://localhost:8080/listo && goto listo
set /a intentos+=1
if %intentos% geq 90 (echo Algun servicio no encendio. Revise la carpeta backend\registros. & pause & exit /b 1)
timeout /t 2 /nobreak >nul
goto esperar

:listo
echo.
echo PasoListo esta listo en http://localhost:8080
echo Para apagarlo, cierre esta ventana.
echo.
start "" http://localhost:8080
pause >nul
