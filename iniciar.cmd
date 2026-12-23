@echo off
cd /d "%~dp0"

where java >nul 2>nul || (echo Falta instalar Java 17 o superior. & pause & exit /b 1)
where npm >nul 2>nul || (echo Falta instalar Node.js 22 o superior. & pause & exit /b 1)

if not exist frontend\node_modules call npm --prefix frontend ci || (pause & exit /b 1)
call npm --prefix frontend run build || (pause & exit /b 1)
if exist backend\src\main\resources\static rmdir /S /Q backend\src\main\resources\static
xcopy /E /I /Y /Q frontend\dist backend\src\main\resources\static >nul

echo.
echo PasoListo se abre en http://localhost:8080
echo Para apagarlo, cierre esta ventana.
echo.
start "" /min cmd /c "timeout /t 25 >nul & start http://localhost:8080"
cd backend
call mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=demo"
pause
