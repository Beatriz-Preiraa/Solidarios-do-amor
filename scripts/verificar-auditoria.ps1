# Verificação local — NÃO executa migrations, NÃO envia nada ao Git e NÃO modifica o banco.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Write-Host 'Projeto Solidarios do Amor: validacoes locais' -ForegroundColor Cyan
Push-Location (Join-Path $root 'backend')
try {
  npm ci
  if ($LASTEXITCODE -ne 0) { throw 'Falha npm ci backend' }
  npm test
  if ($LASTEXITCODE -ne 0) { throw 'Falha nos testes backend' }
  npm audit --audit-level=high
  if ($LASTEXITCODE -ne 0) { Write-Warning 'Verifique alertas de segurança no backend' }
} finally { Pop-Location }
Push-Location (Join-Path $root 'frontend')
try {
  if (-not (Test-Path 'package-lock.json')) {
    Write-Warning 'Lockfile frontend ausente: execute npm install (com rede) para criar um lock compatível antes de npm ci.'
  } else {
    npm ci
    if ($LASTEXITCODE -ne 0) { throw 'Falha npm ci frontend — confira lockfile local atualizado' }
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Falha build frontend' }
    npm audit --audit-level=high
    if ($LASTEXITCODE -ne 0) { Write-Warning 'Verifique alertas de segurança no frontend' }
  }
} finally { Pop-Location }
Write-Host 'Verificacoes locais encerradas. MySQL, Lighthouse e homologacao juridica permanecem etapas separadas.'
