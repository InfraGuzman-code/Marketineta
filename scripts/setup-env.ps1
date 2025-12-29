param(
    [ValidateSet("local", "production")]
    [string]$target = "local",
    [switch]$force
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Split-Path -Parent $scriptDir
$envSuffix = if ($target -eq "local") { ".env.local" } else { ".env.production" }

function Copy-Template {
    param(
        [string]$template,
        [string]$destination
    )

    if (-not (Test-Path $template)) {
        throw "No se encontró la plantilla $template"
    }

    if ((Test-Path $destination) -and (-not $force)) {
        Write-Host "Saltando $destination (ya existe, usa -Force para sobrescribir)" -ForegroundColor Yellow
        return
    }

    Copy-Item $template $destination -Force
    Write-Host "Plantilla copiada a $destination" -ForegroundColor Green
}

Write-Host "Preparando archivos de entorno ($target)..." -ForegroundColor Cyan

# Raíz
$rootTemplate = Join-Path $root "env.example"
$rootDest = Join-Path $root ".env"
if (-not (Test-Path $rootDest) -or $force) {
    Copy-Template -template $rootTemplate -destination $rootDest
} else {
    Write-Host "Archivo .env raíz existente; no se modificó." -ForegroundColor Yellow
}

# API
$apiTemplate = Join-Path $root "apps\api\env.$target.example"
$apiDest = Join-Path $root "apps\api\$envSuffix"
Copy-Template -template $apiTemplate -destination $apiDest

# Web
$webTemplate = Join-Path $root "apps\web\env.$target.example"
$webDest = Join-Path $root "apps\web\$envSuffix"
Copy-Template -template $webTemplate -destination $webDest

Write-Host "Listo. Completa los valores en los archivos generados." -ForegroundColor Cyan

