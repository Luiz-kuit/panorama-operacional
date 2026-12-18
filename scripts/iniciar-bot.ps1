$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host 'Node.js não foi encontrado. Instale Node.js e execute este arquivo novamente.'
  Read-Host 'Pressione Enter para fechar'
  exit 1
}
node .\src\telegram-bot.mjs
