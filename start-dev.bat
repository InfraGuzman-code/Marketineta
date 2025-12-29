@echo off
echo ========================================
echo   MARKETINETA - Entorno de Desarrollo
echo ========================================
echo.

echo [1/4] Verificando dependencias...
call npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm no esta instalado
    pause
    exit /b 1
)

echo [2/4] Instalando firebase-tools si no existe...
call npm list -g firebase-tools >nul 2>&1
if errorlevel 1 (
    echo Instalando firebase-tools...
    call npm install -g firebase-tools
)

echo [3/4] Instalando dependencias del proyecto...
call pnpm install

echo [4/4] Iniciando servicios...
echo.
echo ========================================
echo   URLs del entorno:
echo   - Frontend:  http://localhost:3000
echo   - API:       http://localhost:4000
echo   - Emulators: http://localhost:4001
echo ========================================
echo.
echo Presiona Ctrl+C para detener todos los servicios
echo.

start "Firebase Emulators" cmd /k "firebase emulators:start --import=.emulator-data --export-on-exit"
timeout /t 5 /nobreak >nul
start "API Server" cmd /k "cd apps\api && pnpm dev"
timeout /t 3 /nobreak >nul
start "Web Frontend" cmd /k "cd apps\web && pnpm dev"

echo.
echo Servicios iniciados en ventanas separadas.
echo.
pause

