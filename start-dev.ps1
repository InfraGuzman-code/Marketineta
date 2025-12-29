# ========================================
#   MARKETINETA - Entorno de Desarrollo
# ========================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  MARKETINETA - Entorno de Desarrollo" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Refrescar PATH
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# Verificar pnpm
Write-Host "[1/5] Verificando pnpm..." -ForegroundColor Yellow
try {
    $pnpmVersion = & pnpm --version 2>$null
} catch {
    $pnpmVersion = $null
}
if (-not $pnpmVersion) {
    Write-Host "Instalando pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
}
Write-Host "  pnpm OK" -ForegroundColor Green

# Verificar firebase-tools
Write-Host "[2/5] Verificando firebase-tools..." -ForegroundColor Yellow
try {
    $firebaseVersion = & npx firebase-tools --version 2>$null
} catch {
    $firebaseVersion = $null
}
if (-not $firebaseVersion) {
    Write-Host "Instalando firebase-tools..." -ForegroundColor Yellow
    npm install -g firebase-tools
}
Write-Host "  firebase-tools OK" -ForegroundColor Green

# Crear carpeta de datos del emulador si no existe
if (-not (Test-Path ".emulator-data")) {
    New-Item -ItemType Directory -Path ".emulator-data" | Out-Null
}

# Instalar dependencias
Write-Host "[3/5] Instalando dependencias..." -ForegroundColor Yellow
& npm exec pnpm install

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  URLs del entorno:" -ForegroundColor Green
Write-Host "  - Frontend:  http://localhost:3000" -ForegroundColor White
Write-Host "  - API:       http://localhost:4000" -ForegroundColor White
Write-Host "  - Emulators: http://localhost:4001" -ForegroundColor White
Write-Host "  - Firestore: http://localhost:8282" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Iniciar emuladores en nueva ventana
Write-Host "[4/5] Iniciando Firebase Emulators..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npx firebase-tools emulators:start --project demo-marketineta --import=.emulator-data --export-on-exit"

Write-Host "Esperando que los emuladores inicien..." -ForegroundColor Yellow
Start-Sleep -Seconds 12

# Iniciar API
Write-Host "[5/5] Iniciando API y Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\apps\api'; npm exec pnpm dev"

Start-Sleep -Seconds 3

# Iniciar Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\apps\web'; npm exec pnpm dev"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Todos los servicios iniciados!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Credenciales de prueba (despues de ejecutar seed):" -ForegroundColor Yellow
Write-Host "  Admin:   admin@marketineta.com / Admin123!" -ForegroundColor White
Write-Host "  Dev:     dev@marketineta.com / Dev123!" -ForegroundColor White
Write-Host "  Usuario: usuario@marketineta.com / User123!" -ForegroundColor White
Write-Host ""
Write-Host "Para sembrar datos de prueba, ejecuta en otra terminal:" -ForegroundColor Yellow
Write-Host "  npx ts-node scripts/seed-emulator.ts" -ForegroundColor White
Write-Host ""

