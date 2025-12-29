# Script para iniciar todos los servicios de Marketineta
# Ejecutar: .\start-all-services.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  MARKETINETA - Iniciando Servicios" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Iniciar Firebase Emulators
Write-Host "[1/3] Iniciando Firebase Emulators..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; Write-Host 'Firebase Emulators' -ForegroundColor Green; firebase emulators:start --project demo-marketineta"
Start-Sleep -Seconds 8

# 2. Iniciar Backend API
Write-Host "[2/3] Iniciando Backend API..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\apps\api'; Write-Host 'Backend API' -ForegroundColor Green; pnpm dev"
Start-Sleep -Seconds 5

# 3. Iniciar Frontend
Write-Host "[3/3] Iniciando Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\apps\web'; Write-Host 'Frontend Web' -ForegroundColor Green; pnpm dev"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Todos los servicios iniciados!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "URLs:" -ForegroundColor Yellow
Write-Host "  - Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  - API: http://localhost:4000" -ForegroundColor White
Write-Host "  - Emulators UI: http://localhost:4001" -ForegroundColor White
Write-Host ""
Write-Host "Presiona Ctrl+C para cerrar este script." -ForegroundColor Gray
Write-Host "Las terminales de los servicios seguirán abiertas." -ForegroundColor Gray
Write-Host ""

# Mantener el script abierto
Read-Host "Presiona Enter para cerrar este script"

