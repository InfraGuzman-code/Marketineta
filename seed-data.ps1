# ========================================
#   MARKETINETA - Sembrar datos de prueba
# ========================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Sembrando datos de prueba..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar que los emuladores esten corriendo
Write-Host "Verificando conexion con emuladores..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:4001" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "  Emuladores OK" -ForegroundColor Green
} catch {
    Write-Host "  ERROR: Los emuladores no estan corriendo!" -ForegroundColor Red
    Write-Host "  Ejecuta primero: .\start-dev.ps1" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Ejecutando script de seed..." -ForegroundColor Yellow
npx ts-node scripts/seed-emulator.ts

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Datos sembrados exitosamente!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

