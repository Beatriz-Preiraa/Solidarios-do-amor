# Execute na pasta principal APÓS instalar dependências (npm install/npm ci).
# Não executa migrações e não modifica o MySQL.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Write-Host 'Testes do backend e auditoria' -ForegroundColor Cyan
Push-Location (Join-Path $root 'backend')
try {
    npm test
    if ($LASTEXITCODE -ne 0) { throw 'Falha nos testes do backend' }
    npm audit
    if ($LASTEXITCODE -ne 0) { throw 'Verifique a auditoria do backend' }
} finally { Pop-Location }
Write-Host 'Compilação e auditoria do frontend' -ForegroundColor Cyan
Push-Location (Join-Path $root 'frontend')
try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Falha no build do frontend' }
    npm audit
    if ($LASTEXITCODE -ne 0) { throw 'Verifique a auditoria do frontend' }
} finally { Pop-Location }
Write-Host 'Testes automáticos concluídos. RESTA homologar o banco, o provedor Pix e as permissões em ambiente real.' -ForegroundColor Green
