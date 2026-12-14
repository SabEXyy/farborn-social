# Convenience script to start both Express backend (port 5000) and Vite frontend (port 5173)
$ErrorActionPreference = "Stop"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  $env:Path = "C:\Program Files\nodejs;$env:Path"
}

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "[FARBORN // SIGNAL] Starting Express API on http://localhost:5000 ..."
$serverProc = Start-Process -FilePath "npm.cmd" -ArgumentList "run","dev" -WorkingDirectory "$root\server" -PassThru -NoNewWindow

Write-Host "[FARBORN // SIGNAL] Starting Vite React client on http://localhost:5173 ..."
try {
  Set-Location "$root\client"
  npm.cmd run dev
} finally {
  if ($serverProc -and -not $serverProc.HasExited) {
    Stop-Process -Id $serverProc.Id -Force -ErrorAction SilentlyContinue
  }
}
